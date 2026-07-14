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




        const pastMem = await Memory.find({ isActive: true, userId: session.user.id }).select('_id category fact').lean();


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


        let savedCount = 0;
        if (parsedResult.newMemories && parsedResult.newMemories.length > 0) {
            for (const mem of parsedResult.newMemories as IMemory[]) {
                const createdMemory = await Memory.create({
                    userId: session.user.id,
                    category: mem.category,
                    fact: mem.fact,
                    sourceChatId: chatId,
                    isActive: true,
                });
                savedCount++;

            }
        }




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

        const session = await auth();


        if (!session || !session.user) {
            throw new Error("Unauthorized User")
        }
        await connectDB();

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

        const session = await auth();


        if (!session || !session.user) {
            throw new Error("Unauthorized User")
        }
        await connectDB()
        switch (action) {
            case 'delete': {
                const deleted = await Memory.findOneAndDelete({ _id: id, userId: session.user.id });
                if (!deleted) {
                    throw new Error('Memory not found');

                }
                return { success: true, message: 'Memory deleted successfully' };
            }
            case 'toggle': {

                if (typeof activeStatus !== 'boolean') {
                    throw new Error('Invalid activeStatus')
                }
                const updated = await Memory.findOneAndUpdate({ _id: id, userId: session.user.id }, { isActive: !activeStatus }, { new: true });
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


    } catch (error: any) {
        throw new Error(`Failed to perform memory action: ${error.message}`);
    }
}

export async function deleteAllMemory() {
    try {
        const session = await auth();

        if (!session || !session.user) {
            throw new Error("Unauthorized User")
        }
        await connectDB()
        await Memory.deleteMany({ userId: session.user.id })
        return { success: true, message: 'All memories deleted successfully' };
        
    } catch (error) {
        console.error("Failed to delete all memories:", error);
        throw new Error("Failed to delete all memories")
    }
}