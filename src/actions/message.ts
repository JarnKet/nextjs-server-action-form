"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod"; // Import Zod

// State ที่ Action จะ return
export interface FormState {
    success: boolean;
    message: string;
    errors?: {
        message?: string[];
    };
}

// ... (array 'messages' เหมือนเดิม) ...
const messages: { text: string; id: number }[] = [{ text: "สวัสดี!", id: 1 }];

// 1. สร้าง Schema ด้วย Zod
const MessageSchema = z.object({
    message: z
        .string()
        .min(3, { message: "ข้อความต้องมีอย่างน้อย 3 ตัวอักษร" }),
});

export async function addMessage(
    prevState: FormState,
    formData: FormData
): Promise<FormState> {
    // 2. แปลง FormData เป็น Object ธรรมดา
    const rawFormData = {
        message: formData.get("message"),
    };

    // 3. ตรวจสอบข้อมูลด้วย Zod
    const validatedFields = MessageSchema.safeParse(rawFormData);

    // 4. ถ้าข้อมูลไม่ถูกต้อง ให้คืนค่า error กลับไป
    if (!validatedFields.success) {
        return {
            success: false,
            message: "การตรวจสอบข้อมูลล้มเหลว",
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    // ถ้าข้อมูลถูกต้อง, ดำเนินการต่อ
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const newMessage = { text: validatedFields.data.message, id: Date.now() };
    messages.push(newMessage);
    console.log("ข้อความใหม่:", messages);

    revalidatePath("/");

    return { success: true, message: "เพิ่มข้อความสำเร็จ!" };
}
