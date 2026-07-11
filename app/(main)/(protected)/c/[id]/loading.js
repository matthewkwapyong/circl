import React from "react";

export default function LoadingCommunity() {
    return (
        <div className="w-full min-h-screen bg-background animate-pulse">
            <div className="h-48 md:h-64 bg-muted/60 w-full border-b border-border" />
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative pb-20">
                <div className="absolute -top-16 md:-top-20 left-4 sm:left-6 lg:left-8 h-32 w-32 md:h-40 md:w-40 rounded-full border-4 border-background bg-muted z-10" />
                <div className="pt-20 md:pt-24 flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                    <div className="space-y-4 max-w-2xl w-full">
                        <div className="h-8 bg-muted/60 rounded-2xl w-1/2" />
                        <div className="h-4 bg-muted/60 rounded-2xl w-1/4" />
                        <div className="h-20 bg-muted/60 rounded-2xl w-full mt-4" />
                    </div>
                    <div className="h-11 bg-muted/60 rounded-2xl w-36 shrink-0" />
                </div>
            </div>
        </div>
    );
}
