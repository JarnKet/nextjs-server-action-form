// app/actions.ts

"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

// State interface remains the same
export interface FormState {
    success: boolean;
    message: string;
    errors?: {
        message?: string[];
    };
}

// Zod schema remains the same
const MessageSchema = z.object({
    message: z
        .string()
        .min(3, { message: "ข้อความต้องมีอย่างน้อย 3 ตัวอักษร" }),
});

// --- CHANGE 1: Use the DummyJSON API endpoint ---
const EXTERNAL_API_URL = "https://dummyjson.com/posts/add";

export async function addMessage(
    prevState: FormState,
    formData: FormData
): Promise<FormState> {
    // Validation logic remains the same
    const validatedFields = MessageSchema.safeParse({
        message: formData.get("message"),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: "Validation failed",
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    try {
        const response = await fetch(EXTERNAL_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            // --- CHANGE 2: Adjust the body to match DummyJSON's requirements ---
            body: JSON.stringify({
                title: validatedFields.data.message, // We'll send our message as the 'title'
                userId: 5, // The API requires a userId, so we'll just add a fake one
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            return {
                success: false,
                message: `API Error: ${
                    errorData.message || "Something went wrong"
                }`,
            };
        }

        // Optional: Log the successful response from the API to see what it returns
        const newPost = await response.json();
        console.log("Successfully created post:", newPost);

        revalidatePath("/");
        return { success: true, message: "Message sent to DummyJSON API!" };
    } catch (error) {
        console.error("Fetch Error:", error);
        return {
            success: false,
            message: "Could not connect to the API. Please try again.",
        };
    }
}
