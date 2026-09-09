import React from 'react';
import { motion } from 'framer-motion';
import { CardRarity, PlayerSubPosition, UserPlayerCard } from '@/types';
import { Container } from 'lucide-react';

interface PlayerCardItemProps {
    playerCard: UserPlayerCard | Partial<UserPlayerCard>;
    size?: 'sm' | 'md' | 'lg' | 'pitch';
    isFlipped?: boolean;
    onClick?: () => void;
    showQuantity?: boolean;
    className?: string;
    isSelected?: boolean;
}

export const PlayerCardItem: React.FC<PlayerCardItemProps> = ({
    playerCard,
    size = 'md',
    onClick,
    showQuantity = false,
    className = '',
    isSelected = false,
}) => {
    const card = playerCard.card;
    if (!card) return null;
    const rarity = Number(card.rarity ?? 1);
    const rating = card.rating ?? 75;
    const playerName = card.player?.name ?? 'Player';
    const position = PlayerSubPosition[card.position ?? 1];
    const countryCode = card.player?.country?.code ?? 'ITA';
    const countryFlagUrl =
        card?.country?.img_src ||
        `https://purecatamphetamine.github.io/country-flag-icons/3x2/${countryCode.toUpperCase()}.svg`;
    const clubBadgeUrl = (() => {
        switch (rarity) {
            case CardRarity.ICONIC:
                return '/images/icons/icons-icon.png';
            case CardRarity.HERO:
                return '/images/icons/heroes-icon.png';
            default:
                return card.team?.img_src;
        }
    })();
    const competitionUrl = card.competition?.img_src;
    const photoUrl =
        card.img_src || card.player?.img_src || `https://api.dicebear.com/7.x/bottts/svg?seed=${playerName}`;
    const cardBgTheme =
        card.event?.img_src ||
        'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80';

    const getRarityStyles = () => {
        switch (rarity) {
            case CardRarity.BASE:
                return {
                    outerBorder: 'border-slate-400/80 shadow-[0_0_15px_rgba(148,163,184,0.3)]',
                    innerBorder: 'border-slate-300/70',
                    textAccent: 'text-[#fff]',
                    badgeBg: 'bg-slate-800/80',
                    glow: 'rgba(148, 163, 184, 0.3)',
                };

            case CardRarity.ICONIC:
                return {
                    outerBorder: 'border-blue-500/90 shadow-[0_0_20px_rgba(59,130,246,0.4)]',
                    innerBorder: 'border-sky-300/80',
                    textAccent: 'text-[#7A583B]',
                    badgeBg: 'bg-blue-950/80',
                    glow: 'rgba(59, 130, 246, 0.4)',
                };

            case CardRarity.HERO:
                return {
                    outerBorder: 'border-purple-500/90 shadow-[0_0_22px_rgba(168,85,247,0.5)]',
                    innerBorder: 'border-fuchsia-300/80',
                    textAccent: 'text-fuchsia-300',
                    badgeBg: 'bg-purple-950/80',
                    glow: 'rgba(168, 85, 247, 0.5)',
                };

            case CardRarity.SPECIAL:
                return {
                    outerBorder: 'border-amber-400/90 shadow-[0_0_25px_rgba(245,158,11,0.6)]',
                    innerBorder: 'border-yellow-200/90',
                    textAccent: 'text-amber-300',
                    badgeBg: 'bg-amber-950/80',
                    glow: 'rgba(245, 158, 11, 0.6)',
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
    const getLayoutStyles = () => {
        switch (size) {
            case 'pitch':
                return {
                    container: 'w-24 h-[138px] min-w-[96px] min-h-[138px]',
                    playerImg: 'top-12 bottom-[37%]',
                    ratingContainer: 'px-2.5 pt-3',
                    cardContainer: 'py-3',
                    ratingText: 'text-lg',
                    countryBadge: 'w-4 h-3',
                    clubBadge: 'w-4 h-4',
                    playerName: 'text-xs',
                    positionText: 'text-[8px]',
                };
            case 'sm':
                return {
                    container: 'w-36 h-[208px] min-w-[144px] min-h-[208px]',
                    playerImg: 'top-12 bottom-[35%]',
                    ratingContainer: 'px-4 pt-3',
                    cardContainer: 'py-5',
                    ratingText: 'text-2xl',
                    countryBadge: 'w-4 h-3',
                    clubBadge: 'w-4 h-4',
                    playerName: 'text-base',
                    positionText: 'text-sm',
                };
            case 'md':
                return {
                    container: 'w-52 h-[300px] min-w-[208px] min-h-[300px]',
                    playerImg: 'top-18 bottom-[35%]',
                    ratingContainer: 'px-6 pt-5',
                    cardContainer: 'py-8',
                    ratingText: 'text-3xl',
                    countryBadge: 'w-6 h-4.5',
                    clubBadge: 'w-6 h-6',
                    playerName: 'text-xl',
                    positionText: 'text-base',
                };
            case 'lg':
                return {
                    container: 'w-64 h-[370px] min-w-[256px] min-h-[370px]',
                    playerImg: 'top-18 bottom-[35%]',
                    ratingContainer: 'px-8 pt-8',
                    cardContainer: 'py-10',
                    ratingText: 'text-4xl',
                    countryBadge: 'w-8 h-6',
                    clubBadge: 'w-8 h-8',
                    playerName: 'text-2xl',
                    positionText: 'text-lg',
                };
        }
    }
    const styles = getRarityStyles();
    const layoutStyles = getLayoutStyles();

    return (
        <motion.div
            whileHover={onClick ? { scale: 1.03, y: -3 } : undefined}
            whileTap={onClick ? { scale: 0.97 } : undefined}
            onClick={onClick}
            className={`relative inline-block ${styles.textAccent} select-none cursor-pointer flex-shrink-0 font-doppio ${layoutStyles.container} ${isSelected ? 'ring-4 ring-amber-400 ring-offset-2 ring-offset-black' : ''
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
                    className={`relative w-full h-full ${layoutStyles.cardContainer} overflow-hidden flex flex-col justify-between`}
                >


                    {/* Top Left: Centered Rating & Position directly underneath */}
                    <div className={`relative z-30 ${layoutStyles.ratingContainer} flex flex-col items-center justify-center w-max leading-none pointer-events-none`}>
                        <span className={`${layoutStyles.ratingText} font-bold text-center`}>
                            {rating}
                        </span>
                        <span className={`uppercase tracking-widest font-bold text-center ${layoutStyles.positionText}`}>
                            {position}
                        </span>
                    </div>

                    {/* Center: Player Photo */}
                    <div className={`absolute inset-x-0 ${layoutStyles.playerImg} z-10 flex items-center justify-center pointer-events-none`}>
                        <img
                            src={photoUrl}
                            alt={playerName}
                            className="max-h-full max-w-full object-contain mix-blend-multiply  [mask-image:linear-gradient(to_bottom,black_80%,transparent_100%)]"
                            onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = `https://api.dicebear.com/7.x/bottts/svg?seed=${playerName}`;
                            }}
                        />
                    </div>

                    {/* Bottom Section: Translucent Backdrop (Low Opacity) */}
                    <div className="relative z-30 w-full py-2 px-4 flex flex-col items-center justify-center gap-1 mt-auto">
                        <span className={`w-full text-center uppercase tracking-wider truncate ${layoutStyles.playerName}`}>
                            {playerName}
                        </span>

                        {size !== 'pitch' && (
                            <div className="flex items-center justify-center gap-2.5">

                                <div className={`${layoutStyles.countryBadge} rounded overflow-hidden border border-white/30 flex items-center justify-center`}>
                                    <img src={countryFlagUrl} alt={countryCode} className="w-full h-full object-cover" />
                                </div>

                                {competitionUrl && (
                                    <div className={`${layoutStyles.clubBadge}  flex items-center justify-center overflow-hidden`}>
                                        <img src={competitionUrl} alt="Competition" className="w-full h-full object-contain" />
                                    </div>
                                )
                                }
                                <div className={`${layoutStyles.clubBadge} flex items-center justify-center overflow-hidden`}>
                                    <img src={clubBadgeUrl} alt="Club" className="w-full h-full object-contain" />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Quantity Badge */}
                    {showQuantity && (playerCard.quantity ?? 1) > 1 && (
                        <div className="absolute top-2 right-2 z-40 bg-amber-400 text-black font-extrabold text-[10px] px-2 py-0.5 rounded-full shadow border border-white">
                            x{playerCard.quantity}
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};