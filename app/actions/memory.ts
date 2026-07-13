"use server"

import { auth } from "@/auth";
import connectDB from "@/lib/connectDB";
import { Memory } from "@/lib/model/Memory";
import { IMemory } from "@/types";

export async function extractMemory(userMsg: string, chatId: string, msgId: string) {
    try {
        const session = await auth();
        if (!session || !session.user)
            throw new Error("Unauthorized User")

        await connectDB();
        // const { messageContext, chatId, messageId } = await req.json();

        // 1. Fetch all CURRENTLY ACTIVE memories to show to Qwen
        // We use .select() to only grab what Qwen needs, saving tokens and time.
        const pastMem = await Memory.find({ isActive: true, userId: session.user.id }).select('_id category fact').lean();

        // 2. The highly specific extraction & conflict detection prompt
        const systemPrompt = `
      You are MIRA's internal Memory Extraction Engine. 
      Analyze the user's latest message against their existing memory database.

      EXISTING MEMORIES:
      ${JSON.stringify(pastMem)}

      Task 1: Extract any NEW, permanent facts, preferences, or rules the user stated. Categorize as "preference", "technical", "personal", or "project_rule".
      Task 2: Identify if any NEW fact directly contradicts, updates, or makes an EXISTING memory obsolete.

      Respond ONLY with a raw JSON object in this exact format:
      {
        "newMemories": [{"category": "technical", "fact": "User is using Next.js with Tailwind CSS."}],
        "conflicts": [{"oldMemoryId": "insert_id_here", "oldFact": "User uses vanilla CSS", "newFact": "User uses Tailwind CSS"}]
      }
      If there are no new facts, return {"newMemories": [], "conflicts": []}.
    `;

        const response = await fetch("https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.QWEN_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "qwen-max",
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: `Here is the recent chat context:\n\n${userMsg}` }
                ],
                response_format: { type: "json_object" }
            }),
        });

        const data = await response.json();
        let parsedResult = { newMemories: [], conflicts: [] };

        // Parse the JSON object Qwen returns
        try {
            const content = data.choices[0].message.content;
            const cleanJson = content.replace(/```json/g, '').replace(/```/g, '').trim();
            parsedResult = JSON.parse(cleanJson);
        } catch (e) {
            console.log("No new memories found or parsing failed.", e);
            return {
                saved: 0,
                messageId: msgId,
                newMemories: [],
                conflicts: []
            };

        }

        // 3. Save the NEW extracted facts to MongoDB immediately
        let savedCount = 0;
        if (parsedResult.newMemories && parsedResult.newMemories.length > 0) {
            for (const mem of parsedResult.newMemories as IMemory[]) {
                const createdMemory = await Memory.create({
                    userId: session.user.id, // Assuming session.user.id is the user's ObjectId
                    category: mem.category,
                    fact: mem.fact,
                    sourceChatId: chatId,
                    isActive: true,
                });
                savedCount++;

            }
        }

        // 4. Return BOTH the saved count and the conflicts to the frontend
        // We DO NOT delete the old memory here. We let the frontend ask the user first!
        // Ensure newMemories is an array and each item is treated as an object for spreading
        const newMemories = (parsedResult.newMemories || []).map((mem: any) => ({ ...(mem || {}), chatId, isActive: true }));

        return {
            saved: savedCount,
            messageId: msgId,
            newMemories,
            conflicts: parsedResult.conflicts
        }

    } catch (error) {
        console.error("Memory extraction error:", error);
        throw new Error("Failed to extract memory")
    }
}

export async function getMemories() {
    try {
        // 1. Check who is making the request
        const session = await auth();

        // 2. If they have no session, kick them out immediately
        if (!session || !session.user) {
            throw new Error("Unauthorized User")
        }
        await connectDB();
        // find every memory for the logged-in user
        const memories = await Memory.find({ userId: session.user.id }).lean();
        if (!memories) {
            return []
        }
        return JSON.parse(JSON.stringify(memories));

    } catch (error: any) {
        throw new Error(`Failed to fetch memories: ${error.message}` || "Failed to fetch memories")
    }
}
export async function memoryAction(
    id: string | undefined,
    action: 'delete' | 'toggle' | 'deactivate',
    activeStatus?: boolean,
    fact?: string
) {
    try {
        // 1. Check who is making the request
        const session = await auth();

        // 2. If they have no session, kick them out immediately
        if (!session || !session.user) {
            throw new Error("Unauthorized User")
        }
        await connectDB()
        switch (action) {
            case 'delete': {
                const deleted = await Memory.findByIdAndDelete(id);
                if (!deleted) {
                    throw new Error('Memory not found');

                }
                return { success: true, message: 'Memory deleted successfully' };
            }
            case 'toggle': {
                // toggle active status of the memory
                if (typeof activeStatus !== 'boolean') {
                    throw new Error('Invalid activeStatus')
                }
                const updated = await Memory.findByIdAndUpdate(id, { isActive: !activeStatus }, { new: true });
                if (!updated) {
                    throw new Error('Memory not found')
                }
                return { success: true, message: 'Memory updated successfully' }
            }
            case 'deactivate': {
                const deactivated = id
                    ? await Memory.findByIdAndUpdate(id, { isActive: false }, { new: true })
                    : await Memory.findOneAndUpdate({ fact, userId: session.user.id }, { isActive: false }, { new: true });

                if (!deactivated) {
                    throw new Error("Memory not Found")
                }

                return { success: true, message: 'Memory deactivated successfully' };
            }


            default: {
                console.log('Invalid action');
                throw new Error(`Invalid action`)
            }
        }

        // return NextResponse.json({ message: 'Success' }, { status: 200 });
    } catch (error: any) {
        throw new Error(`Failed to perform memory action: ${error.message}`);
    }
}