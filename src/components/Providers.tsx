"use client";

import { Toaster } from "react-hot-toast";

const Providers = ({ children }: { children: React.ReactNode }) => {
    return (
        <div>
            {children}
            <Toaster position="top-center" />
        </div>
    );
};

export default Providers;
