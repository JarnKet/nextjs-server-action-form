// "use client"; // เปลี่ยนเป็น Client Component

// import { useActionState } from "react";
// import { addMessage, FormState } from "@/actions/message";
// import { useFormStatus } from "react-dom";

// // สร้าง Component สำหรับปุ่มเพื่อใช้ useFormStatus
// function SubmitButton() {
//     const { pending } = useFormStatus();

//     return (
//         <button
//             type="submit"
//             disabled={pending}
//             className="bg-blue-500 text-white px-4 py-1 rounded disabled:bg-gray-400"
//         >
//             {pending ? "กำลังส่ง..." : "ส่ง"}
//         </button>
//     );
// }

// // สมมติว่านี่คือข้อมูลเริ่มต้นที่มาจาก Server
// const initialMessages = [{ text: "สวัสดี!", id: 1 }];

// export default function GuestbookPage() {
//     const initialState: FormState = { success: false, message: "" };
//     const [state, formAction] = useActionState(addMessage, initialState);

//     return (
//         <main className="p-8 max-w-lg mx-auto">
//             <h1 className="text-2xl font-bold mb-4">Guestbook</h1>

//             <form action={formAction} className="flex flex-col gap-2 mb-4">
//                 <div className="flex gap-2">
//                     <input
//                         type="text"
//                         name="message"
//                         placeholder="เขียนข้อความของคุณ..."
//                         className="border rounded px-2 py-1 flex-grow"
//                         aria-describedby="message-error"
//                     />
//                     <SubmitButton />
//                 </div>
//                 <div id="message-error" aria-live="polite" aria-atomic="true">
//                     {state?.errors?.message &&
//                         state.errors.message.map((error: string) => (
//                             <p
//                                 className="mt-1 text-sm text-red-500"
//                                 key={error}
//                             >
//                                 {error}
//                             </p>
//                         ))}
//                 </div>
//             </form>

//             {state?.message && (
//                 <p
//                     className={
//                         state.success ? "text-green-500" : "text-red-500"
//                     }
//                 >
//                     {state.message}
//                 </p>
//             )}

//             {/* ตอนนี้เรายังไม่แสดงรายการข้อความจริง */}
//             <ul className="mt-4 space-y-2">
//                 {initialMessages.map((msg) => (
//                     <li key={msg.id} className="border-b pb-1">
//                         {msg.text}
//                     </li>
//                 ))}
//             </ul>
//         </main>
//     );
// }

// Use Optimistic
"use client";

import { useActionState, useOptimistic, useRef, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { addMessage, FormState } from "@/actions/message";
import toast from "react-hot-toast";

// สร้าง Type สำหรับข้อความ
type Message = {
    text: string;
    id: number;
};

// --- Components ย่อย ---

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="bg-blue-500 text-white px-4 py-1 rounded disabled:bg-gray-400"
        >
            {pending ? "กำลังส่ง..." : "ส่ง"}
        </button>
    );
}

function MessageList({ messages }: { messages: Message[] }) {
    return (
        <ul className="mt-4 space-y-2">
            {messages.map((msg) => (
                <li key={msg.id} className="border-b pb-1">
                    {msg.text}
                </li>
            ))}
        </ul>
    );
}

// --- Component หลัก ---

export default function GuestbookPage() {
    const initialMessages: Message[] = [{ text: "สวัสดี!", id: 1 }];
    const formRef = useRef<HTMLFormElement>(null);
    const initialState: FormState = { success: false, message: "" };

    const [optimisticMessages, addOptimisticMessage] = useOptimistic<
        Message[],
        string
    >(initialMessages, (currentState, newMessageText) => [
        ...currentState,
        { text: newMessageText, id: Math.random() },
    ]);

    const [state, formAction] = useActionState(async (prevState, formData) => {
        const messageText = formData.get("message") as string;
        addOptimisticMessage(messageText);
        formRef.current?.reset();
        return await addMessage(prevState, formData);
    }, initialState);

    // 2. ใช้ useEffect เพื่อจัดการ Toast
    useEffect(() => {
        // ถ้าสำเร็จ ให้แสดง success toast
        if (state.success) {
            toast.success(state.message);
        }
        // ถ้าล้มเหลว และ *ไม่ใช่* error จากการ validate (ซึ่งควรแสดงใต้ input)
        else if (state.message && !state.errors) {
            toast.error(state.message);
        }
    }, [state]); // Effect นี้จะทำงานทุกครั้งที่ `state` เปลี่ยน

    return (
        <main className="p-8 max-w-lg mx-auto">
            <h1 className="text-2xl font-bold mb-4">
                Optimistic Guestbook with API & Toasts
            </h1>

            <form
                ref={formRef}
                action={formAction}
                className="flex flex-col gap-2 mb-4"
            >
                <div className="flex gap-2">
                    <input
                        type="text"
                        name="message"
                        placeholder="เขียนข้อความของคุณ..."
                        className="border rounded px-2 py-1 flex-grow"
                        required
                    />
                    <SubmitButton />
                </div>
                {/* แสดงข้อผิดพลาดจากการ validate เหมือนเดิม */}
                {state?.errors?.message && (
                    <p className="text-sm text-red-500">
                        {state.errors.message[0]}
                    </p>
                )}
            </form>

            {/* 3. เราลบการแสดงข้อความสถานะที่เป็น <p> tag ออกไปแล้ว */}

            <MessageList messages={optimisticMessages} />
        </main>
    );
}
