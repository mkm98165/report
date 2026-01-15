import React from 'react';

interface AuthLayoutProps {
    children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-mint-lightest via-mint-soft to-sage-warm relative overflow-hidden">
            {/* Decorative background blobs */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-mint-soft/40 rounded-full blur-3xl opacity-60"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-sage-warm/30 rounded-full blur-3xl opacity-60"></div>
            </div>

            <div className="w-full max-w-md p-8 bg-[#F7FFE8] rounded-[28px] shadow-xl border border-sage-warm/20 relative z-10 backdrop-blur-sm">
                <div className="mb-8 text-center">
                    <div className="w-16 h-16 bg-sage-deep rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-sage-deep/20">
                        <span className="text-2xl font-bold text-white">FT</span>
                    </div>
                    <h1 className="text-2xl font-bold text-neutral-dark">FabTrack</h1>
                    <p className="text-neutral-mid mt-1 text-sm">Smart Production Tracking for Every Role</p>
                </div>
                {children}
            </div>
        </div>
    );
};

export default AuthLayout;
