import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Pack } from '@/types';

interface PackCardItemProps {
    pack: Pack;
    userCoins: number;
    userLevel?: number;
    onOpen: (pack: Pack) => void;
    onViewOdds: (pack: Pack) => void;
    isOpening?: boolean;
}

export const PackCardItem: React.FC<PackCardItemProps> = ({
    pack,
    userCoins,
    userLevel = 1,
    onOpen,
    onViewOdds,
    isOpening = false,
}) => {
    const { t } = useTranslation();
    const hasEnoughCoins = userCoins >= pack.price_coins;
    const meetsLevelReq = !pack.required_level || userLevel >= pack.required_level;
    const canOpen = hasEnoughCoins && meetsLevelReq && !isOpening;

    // Theme color from event or default gold
    const themeColor = pack.event?.theme_color || '#FFD700';

    return (
        <motion.div
            whileHover={{ y: -6, scale: 1.02 }}
            transition={{ duration: 0.2 }}
            className="relative flex flex-col justify-between rounded-2xl font-doppio  bg-gradient-to-b from-white/10 via-white/5 to-transparent hover:from-primary/50 hover:via-amber-500/20 hover:to-transparent transition-all shadow-xl group"
        >
            <div className="relative w-full h-full  bg-zinc-900/90 backdrop-blur-xl p-5 md:p-6 flex flex-col justify-between overflow-hidden">
                {/* Ambient glow in background matching event */}
                <div
                    className="absolute -top-16 -end-16 w-36 h-36  blur-3xl opacity-20 pointer-events-none group-hover:opacity-40 transition-opacity"
                    style={{ backgroundColor: themeColor }}
                />

                {/* Top Badges: Event Name & Level Requirement */}
                <div className="flex items-center justify-between gap-2 z-10">



                </div>

                {/* Middle: Pack Visual Artwork */}
                <div className="relative my-6 flex flex-col items-center justify-center">
                    {/* Glowing circular aura */}
                    <div
                        className="absolute w-48 h-60 blur-2xl opacity-30 group-hover:opacity-60 transition-opacity"
                        style={{ backgroundColor: themeColor }}
                    />

                    {/* Pack Visual Box */}
                    <div
                        className="relative w-48 h-60 bg-cover bg-center bg-no-repeat shadow-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                        style={{
                            backgroundImage: `url(${pack.img_src})`,
                        }}
                    >
                        <div className="w-full h-full p-3 flex flex-col items-center justify-between  relative overflow-hidden text-center">
                            <div className="absolute top-0 start-0 bg-black/70 w-full flex items-center justify-between p-0 m-0">
                                {pack.event ? (
                                    <span
                                        className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5"
                                        style={{
                                            backgroundColor: `${themeColor}`,
                                            color: `white`,
                                        }}
                                    >
                                        {pack.event.name}
                                    </span>
                                ) : (
                                    <span className="text-[10px] font-bold uppercase text-white bg-white/5 px-2.5 py-1">
                                        {t('user.store.card.baseBadge')}
                                    </span>
                                )}
                                {(pack.required_level && pack.required_level > 1 && !meetsLevelReq) && (
                                    <span
                                        className={`text-[10px] font-bold px-2 py-0.5 flex items-center gap-1 bg-rose-300 text-rose-800 `}
                                    >
                                        <span className="material-symbols-outlined  text-[10px]">
                                            lock
                                        </span>
                                        {t('user.store.lvlShort', { level: pack.required_level })}
                                    </span>
                                )}
                            </div>


                            <div className="absolute bottom-0 start-0 bg-black/70 w-full flex items-center justify-around">
                                <div>
                                    <p className='m-0'>{t('user.store.card.playersLabel')}</p>
                                    <span className="material-symbols-outlined text-xs">
                                        group
                                    </span>
                                </div>
                                <div>
                                    <p className='m-0'>
                                        {t('user.store.card.priceLabel')}
                                    </p>
                                    <p className='m-0 text-amber-400 flex items-center gap-1'>
                                        <img
                                            src="/images/icons/coin.png" alt={t('user.store.coins')} className="w-4 h-4" />

                                        {pack.price_coins.toLocaleString()}
                                    </p>
                                </div>
                                <div>
                                    <p className='m-0'>{t('user.store.card.itemsLabel')}</p>
                                    <p className='m-0'>{pack.cards_count}</p>
                                </div>
                            </div>


                        </div>
                    </div>
                </div>

                {/* Pack Details */}
                <div className="z-10 flex flex-col gap-2">
                    <div className='flex items-center justify-between w-full'>
                        <h3 className="font-black text-lg md:text-xl text-white tracking-tight">
                            {pack.name}
                        </h3>
                        <button
                            onClick={() => onViewOdds(pack)}
                            title={t('user.store.viewOdds')}
                            className="text-start flex items-center justify-between text-xs text-amber-400 hover:text-amber-300 py-1 transition-colors font-mono"
                        >
                            <span className="material-symbols-outlined text-sm">visibility</span>
                        </button>
                    </div>
                    <div>


                        <p className="text-xs text-white/60 line-clamp-2 mt-1 min-h-[32px]">
                            {pack.description || t('user.store.card.defaultDesc')}
                        </p>
                    </div>

                    {/* View Odds Button */}


                    {/* Pricing & Open Button */}
                    <div className="pt-2 border-t border-white/5 flex items-center justify-center">


                        <motion.button
                            whileHover={canOpen ? { scale: 1.05 } : undefined}
                            whileTap={canOpen ? { scale: 0.95 } : undefined}
                            onClick={() => onOpen(pack)}
                            disabled={!canOpen}
                            className={`w-full text-center justify-center font-black text-xs md:text-sm px-5 py-2.5 rounded-xl transition-all flex items-center gap-1.5 shadow-lg ${canOpen
                                ? 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black shadow-amber-500/20'
                                : !meetsLevelReq
                                    ? 'bg-purple-950/40 text-purple-400 border border-purple-800/40 cursor-not-allowed'
                                    : 'bg-white/5 text-white/30 border border-white/5 cursor-not-allowed'
                                }`}
                        >
                            {isOpening ? (
                                <>
                                    <span className="material-symbols-outlined text-base animate-spin">
                                        progress_activity
                                    </span>
                                    <span>{t('user.store.card.opening')}</span>
                                </>
                            ) : !meetsLevelReq ? (
                                <span>{t('user.store.card.levelLocked', { level: pack.required_level })}</span>
                            ) : !hasEnoughCoins ? (
                                <span>{t('user.store.card.insufficientCoinsUpper')}</span>
                            ) : (
                                <>
                                    <span className="material-symbols-outlined text-base">
                                        lock_open
                                    </span>
                                    <span>{t('user.store.card.openPackUpper')}</span>
                                </>
                            )}
                        </motion.button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
