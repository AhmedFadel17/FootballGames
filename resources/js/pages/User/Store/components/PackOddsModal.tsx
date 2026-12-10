import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { CardRarity, Pack } from '@/types';

interface PackOddsModalProps {
    pack: Pack | null;
    isOpen: boolean;
    onClose: () => void;
}

export const PackOddsModal: React.FC<PackOddsModalProps> = ({ pack, isOpen, onClose }) => {
    const { t } = useTranslation();
    if (!isOpen || !pack) return null;

    const dropRules = pack.drop_rules || [];

    const getRarityLabel = (rarity: number | null | undefined) => {
        switch (rarity) {
            case CardRarity.BASE:
                return { name: t('user.store.odds.rarities.base'), color: 'text-fuchsia-400 border-fuchsia-500/30 bg-fuchsia-500/10' };
            case CardRarity.SPECIAL:
                return { name: t('user.store.odds.rarities.special'), color: 'text-amber-400 border-amber-500/30 bg-amber-500/10' };
            case CardRarity.HERO:
                return { name: t('user.store.odds.rarities.hero'), color: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10' };
            case CardRarity.ICONIC:
                return { name: t('user.store.odds.rarities.iconic'), color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' };
            default:
                return { name: t('user.store.odds.rarities.unknown'), color: 'text-gray-400 border-gray-500/30 bg-gray-500/10' };
        }
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 15 }}
                    className="relative w-full max-w-lg rounded-2xl bg-zinc-900 border border-white/10 p-6 shadow-2xl text-white overflow-hidden"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between pb-4 border-b border-white/10">
                        <div className="flex items-center gap-3">
                            <span className="material-symbols-outlined text-amber-400 text-2xl">
                                analytics
                            </span>
                            <div>
                                <h2 className="font-headline font-black text-xl text-white">
                                    {t('user.store.odds.title', { name: pack.name })}
                                </h2>
                                <p className="text-xs text-white/50">
                                    {t('user.store.odds.subtitle')}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                        >
                            <span className="material-symbols-outlined">close</span>
                        </button>
                    </div>

                    {/* Pack Overview */}
                    <div className="grid grid-cols-3 gap-2 my-4">
                        <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                            <span className="text-[10px] font-mono text-white/40 block">{t('user.store.odds.itemsLabel')}</span>
                            <span className="font-headline font-bold text-base text-amber-300">
                                {pack.cards_count || 1}
                            </span>
                        </div>
                        <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                            <span className="text-[10px] font-mono text-white/40 block">{t('user.store.odds.priceLabel')}</span>
                            <span className="font-headline font-bold text-base text-amber-400">
                                {pack.price_coins.toLocaleString()} 🪙
                            </span>
                        </div>
                        <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                            <span className="text-[10px] font-mono text-white/40 block">{t('user.store.odds.reqLevelLabel')}</span>
                            <span className="font-headline font-bold text-base text-purple-300">
                                {t('user.store.lvlShort', { level: pack.required_level || 1 })}
                            </span>
                        </div>
                    </div>

                    {/* Odds List */}
                    <div className="space-y-2 max-h-72 overflow-y-auto pe-1">
                        {dropRules.length === 0 ? (
                            <div className="text-center py-6 text-sm text-white/40 font-mono">
                                {t('user.store.odds.standardDistribution')}
                            </div>
                        ) : (
                            dropRules.map((rule, idx) => {
                                const rarityInfo = getRarityLabel(rule.rarity);
                                return (
                                    <div
                                        key={idx}
                                        className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <span
                                                className={`text-xs font-bold px-2 py-0.5 rounded-md border ${rarityInfo.color}`}
                                            >
                                                {rarityInfo.name}
                                            </span>
                                            <span className="text-xs text-white/80 font-medium">
                                                {rule.drop_type === 'coins'
                                                    ? t('user.store.odds.drops.coins', {
                                                        min: rule.min_coins || 0,
                                                        max: rule.max_coins || 0,
                                                    })
                                                    : rule.drop_type === 'powerup'
                                                        ? t('user.store.odds.drops.powerup')
                                                        : rule.drop_type === 'cosmetic'
                                                            ? t('user.store.odds.drops.cosmetic')
                                                            : rule.event?.name
                                                                ? t('user.store.odds.drops.eventCard', { event: rule.event.name })
                                                                : t('user.store.odds.drops.playerCard')}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1">
                                            <span dir="ltr" className="font-mono font-bold text-sm text-emerald-400">
                                                {Number(rule.drop_percentage).toFixed(1)}%
                                            </span>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Footer */}
                    <div className="mt-5 pt-3 border-t border-white/10 flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-headline font-bold text-xs tracking-wider transition-colors"
                        >
                            {t('user.store.odds.closeBtn')}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
