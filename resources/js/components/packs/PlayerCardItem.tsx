import React from 'react';
import { motion } from 'framer-motion';
import { CardRarity, UserPlayerCard } from '@/types';

interface PlayerCardItemProps {
    card: UserPlayerCard | Partial<UserPlayerCard>;
    size?: 'sm' | 'md' | 'lg' | 'pitch';
    isFlipped?: boolean;
    onClick?: () => void;
    showQuantity?: boolean;
    className?: string;
    isSelected?: boolean;
}

export const PlayerCardItem: React.FC<PlayerCardItemProps> = ({
    card,
    size = 'md',
    onClick,
    showQuantity = false,
    className = '',
    isSelected = false,
}) => {
    const rarity = Number(card.rarity ?? 1);
    const rating = card.rating ?? 75;
    const playerName = card.player?.name ?? 'Player';
    const position = 'ST';
    const countryCode = card.player?.country?.code ?? 'ITA';
    const countryFlagUrl =
        card.player?.country?.img_src ||
        `https://purecatamphetamine.github.io/country-flag-icons/3x2/${countryCode.toUpperCase()}.svg`;
    const clubBadgeUrl =
        card.player?.team?.img_src ||
        'https://upload.wikimedia.org/wikipedia/en/a/a7/Paris_Saint-Germain_F.C..svg';
    const photoUrl =
        card.img_src || card.player?.img_src || `https://api.dicebear.com/7.x/bottts/svg?seed=${playerName}`;
    const cardBgTheme =
        card.event?.img_src ||
        'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80';

    const getRarityStyles = () => {
        switch (rarity) {
            case CardRarity.COMMON:
                return {
                    outerBorder: 'border-slate-400/80 shadow-[0_0_15px_rgba(148,163,184,0.3)]',
                    innerBorder: 'border-slate-300/70',
                    textAccent: 'text-slate-200',
                    badgeBg: 'bg-slate-800/80',
                    glow: 'rgba(148, 163, 184, 0.3)',
                };

            case CardRarity.RARE:
                return {
                    outerBorder: 'border-blue-500/90 shadow-[0_0_20px_rgba(59,130,246,0.4)]',
                    innerBorder: 'border-sky-300/80',
                    textAccent: 'text-sky-300',
                    badgeBg: 'bg-blue-950/80',
                    glow: 'rgba(59, 130, 246, 0.4)',
                };

            case CardRarity.EPIC:
                return {
                    outerBorder: 'border-purple-500/90 shadow-[0_0_22px_rgba(168,85,247,0.5)]',
                    innerBorder: 'border-fuchsia-300/80',
                    textAccent: 'text-fuchsia-300',
                    badgeBg: 'bg-purple-950/80',
                    glow: 'rgba(168, 85, 247, 0.5)',
                };

            case CardRarity.LEGENDARY:
                return {
                    outerBorder: 'border-amber-400/90 shadow-[0_0_25px_rgba(245,158,11,0.6)]',
                    innerBorder: 'border-yellow-200/90',
                    textAccent: 'text-amber-300',
                    badgeBg: 'bg-amber-950/80',
                    glow: 'rgba(245, 158, 11, 0.6)',
                };

            case CardRarity.ICON:
                return {
                    outerBorder: 'border-emerald-400/90 shadow-[0_0_30px_rgba(52,211,153,0.7)]',
                    innerBorder: 'border-teal-200/90',
                    textAccent: 'text-emerald-300',
                    badgeBg: 'bg-emerald-950/80',
                    glow: 'rgba(52, 211, 153, 0.7)',
                };

            default:
                return {
                    outerBorder: 'border-slate-500/80 shadow-[0_0_15px_rgba(100,116,139,0.3)]',
                    innerBorder: 'border-slate-400/70',
                    textAccent: 'text-slate-200',
                    badgeBg: 'bg-slate-900/80',
                    glow: 'rgba(100, 116, 139, 0.3)',
                };
        }
    };

    const styles = getRarityStyles();

    // Enforce fixed widths and heights strictly
    const sizeClasses = {
        pitch: 'w-24 h-[138px] min-w-[96px] min-h-[138px]',
        sm: 'w-36 h-[208px] min-w-[144px] min-h-[208px]', // (144px x 208px)
        md: 'w-52 h-[300px] min-w-[208px] min-h-[300px]',
        lg: 'w-64 h-[370px] min-w-[256px] min-h-[370px]',
    }[size];

    const playerImgClasses = {
        pitch: 'top-12 bottom-[37%]',
        sm: 'top-12 bottom-[37%]',
        md: 'top-18 bottom-[37%]',
        lg: 'top-18 bottom-[30%]',
    }[size];

    const ratingContainerClasses = {
        pitch: 'px-2.5 pt-3',
        sm: 'px-4 pt-5',
        md: 'px-7 pt-8',
        lg: 'px-10 pt-12',
    }[size];

    const cardContainerClasses = {
        pitch: 'py-3',
        sm: 'py-5',
        md: 'py-8',
        lg: 'py-10',
    }[size];

    return (
        <motion.div
            whileHover={onClick ? { scale: 1.03, y: -3 } : undefined}
            whileTap={onClick ? { scale: 0.97 } : undefined}
            onClick={onClick}
            className={`relative inline-block select-none cursor-pointer flex-shrink-0 font-doppio ${sizeClasses} ${isSelected ? 'ring-4 ring-amber-400 ring-offset-2 ring-offset-black' : ''
                } ${className}`}
        >
            {/* Outer Container with 1px border and 3px padding */}
            <div
                className={`w-full h-full  bg-center bg-cover z-0`}
                style={{
                    // boxShadow: `0 0 20px ${styles.glow}`,
                    backgroundImage: `url(${cardBgTheme})`
                }}
            >
                {/* Inner Card with 1px border */}
                <div
                    className={`relative w-full h-full ${cardContainerClasses} overflow-hidden flex flex-col justify-between`}
                >


                    {/* Top Left: Centered Rating & Position directly underneath */}
                    <div className={`relative z-30 ${ratingContainerClasses} flex flex-col items-center justify-center w-max leading-none pointer-events-none`}>
                        <span className="text-2xl md:text-3xl text-white/90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-center">
                            {rating}
                        </span>
                        <span className="text-xs md:text-sm text-white/90 uppercase tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] text-center">
                            {position}
                        </span>
                    </div>

                    {/* Center: Player Photo */}
                    <div className={`absolute inset-x-0 ${playerImgClasses} z-10 flex items-center justify-center pointer-events-none`}>
                        <img
                            src={photoUrl}
                            alt={playerName}
                            className="max-h-full max-w-full object-contain mix-blend-multiply drop-shadow-[0_8px_12px_rgba(0,0,0,0.8)]"
                            onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = `https://api.dicebear.com/7.x/bottts/svg?seed=${playerName}`;
                            }}
                        />
                    </div>

                    {/* Bottom Section: Translucent Backdrop (Low Opacity) */}
                    <div className="relative z-30 w-full py-2 px-4 flex flex-col items-center justify-center gap-1 mt-auto">
                        <span className="w-full text-center text-white uppercase tracking-wider text-xs md:text-sm truncate">
                            {playerName}
                        </span>

                        {size !== 'pitch' && (
                            <div className="flex items-center justify-center gap-2.5">
                                <div className="w-6 h-6 rounded-full bg-black/40 border border-white/20 p-0.5 flex items-center justify-center overflow-hidden">
                                    <img src={clubBadgeUrl} alt="Club" className="w-full h-full object-contain" />
                                </div>
                                <div className="w-6 h-4 rounded overflow-hidden border border-white/30 flex items-center justify-center">
                                    <img src={countryFlagUrl} alt={countryCode} className="w-full h-full object-cover" />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Quantity Badge */}
                    {showQuantity && (card.quantity ?? 1) > 1 && (
                        <div className="absolute top-2 right-2 z-40 bg-amber-400 text-black font-extrabold text-[10px] px-2 py-0.5 rounded-full shadow border border-white">
                            x{card.quantity}
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};