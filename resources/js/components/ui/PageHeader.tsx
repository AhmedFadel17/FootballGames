import React from 'react';

export interface PageHeaderProps {
    chipText: string;
    titlePrefix: string;
    gradientText?: string;
    description: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
    chipText,
    titlePrefix,
    gradientText,
    description,
}) => {
    return (
        <div className="space-y-1">
            {/* Upper Status Pulse Chip */}
            <div className="flex items-center gap-2.5 mb-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_10px_#FF7700]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
                    {chipText}
                </span>
            </div>

            {/* Main Composite Heading */}
            <h1 className="text-3xl sm:text-4xl font-headline font-bold uppercase tracking-wide text-slate-900 dark:text-white">
                {titlePrefix}{' '}
                {gradientText && (
                    <span className="text-gradient-primary">{gradientText}</span>
                )}
            </h1>

            {/* Narrative Meta Description */}
            <p className="text-slate-600 dark:text-slate-400 text-sm">
                {description}
            </p>
        </div>
    );
};