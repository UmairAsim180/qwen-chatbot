import connectDB from "@/app/utils/connectDB";
import { Memory } from "@/app/model/Memory"; // Ensure path matches your setup
import { NextResponse } from "next/server";
import { IConflicts, IMemoryFact } from "@/app/types";

export async function POST(req: Request) {
    try {
        await connectDB();
        const { messageContext, chatId, messageId } = await req.json();

        // 1. Fetch all CURRENTLY ACTIVE memories to show to Qwen
        // We use .select() to only grab what Qwen needs, saving tokens and time.
        const pastMem = await Memory.find({ isActive: true }).select('_id category fact').lean();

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
                    { role: "user", content: `Here is the recent chat context:\n\n${messageContext}` }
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
            return NextResponse.json({ saved: 0, conflicts: [] });
        }

        // 3. Save the NEW extracted facts to MongoDB immediately
        let savedCount = 0;
        if (parsedResult.newMemories && parsedResult.newMemories.length > 0) {
            for (const mem of parsedResult.newMemories as IMemoryFact[]) {
                const createdMemory = await Memory.create({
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

        return NextResponse.json({
            saved: savedCount,
            messageId,
            newMemories,
            conflicts: parsedResult.conflicts
        });

    } catch (error) {
        console.error("Memory extraction error:", error);
        return NextResponse.json({ error: "Failed to extract memory" }, { status: 500 });
    }
}