import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UserPlayerCard, UserInventoryPowerup, UserInventoryCosmetic, PlayerSubPosition } from '@/types';
import { PlayerCardItem } from '@/components/packs/PlayerCardItem';
import PackPlayerCard from '@/components/ui/Cards/PackPlayerCard';

interface ClubCollectionBinderProps {
    cards: UserPlayerCard[];
    powerups: UserInventoryPowerup[];
    cosmetics: UserInventoryCosmetic[];
}

export const ClubCollectionBinder: React.FC<ClubCollectionBinderProps> = ({
    cards,
    powerups,
    cosmetics,
}) => {
    const { t } = useTranslation();
    const [activeSection, setActiveSection] = useState<'cards' | 'powerups' | 'cosmetics'>('cards');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedRarityFilter, setSelectedRarityFilter] = useState<number | 'ALL'>('ALL');
    const [selectedPositionFilter, setSelectedPositionFilter] = useState<string>('ALL');

    // Filter player cards
    const filteredCards = cards.filter((playerCard) => {
        const name = playerCard.card?.player?.name?.toLowerCase() || '';
        const matchesSearch = name.includes(searchQuery.toLowerCase());

        const rarity = Number(playerCard.card?.rarity ?? 1);
        const matchesRarity = selectedRarityFilter === 'ALL' || rarity === selectedRarityFilter;

        const pos = (playerCard.card.position || playerCard.card.player?.position?.toString() || '');
        let matchesPos = true;
        if (selectedPositionFilter !== 'ALL') {
            if (selectedPositionFilter === 'FWD') matchesPos = [PlayerSubPosition.ST, PlayerSubPosition.CF, PlayerSubPosition.LW, PlayerSubPosition.RW].includes(pos);
            else if (selectedPositionFilter === 'MID') matchesPos = [PlayerSubPosition.CM, PlayerSubPosition.CAM, PlayerSubPosition.CDM, PlayerSubPosition.LM, PlayerSubPosition.RM].includes(pos);
            else if (selectedPositionFilter === 'DEF') matchesPos = [PlayerSubPosition.CB, PlayerSubPosition.LB, PlayerSubPosition.RB, PlayerSubPosition.LWB, PlayerSubPosition.RWB].includes(pos);
            else if (selectedPositionFilter === 'GK') matchesPos = pos === PlayerSubPosition.GK;
        }

        return matchesSearch && matchesRarity && matchesPos;
    });

    const totalCardsCount = cards.reduce((acc, c) => acc + (c.quantity || 1), 0);

    return (
        <div className="flex flex-col gap-6">
            {/* Binder Navigation Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-zinc-900/80 border border-white/10 rounded-2xl p-4 md:p-5 backdrop-blur-xl">
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setActiveSection('cards')}
                        className={`font-headline font-black text-xs md:text-sm px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${activeSection === 'cards'
                            ? 'bg-primary text-black shadow-[0_0_15px_rgba(20,241,149,0.3)]'
                            : 'bg-white/5 text-white/60 hover:text-white'
                            }`}
                    >
                        <span className="material-symbols-outlined text-base">style</span>
                        <span>{t('user.myTeam.binder.cardsTab', { count: totalCardsCount })}</span>
                    </button>

                    <button
                        onClick={() => setActiveSection('powerups')}
                        className={`font-headline font-black text-xs md:text-sm px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${activeSection === 'powerups'
                            ? 'bg-primary text-black shadow-[0_0_15px_rgba(20,241,149,0.3)]'
                            : 'bg-white/5 text-white/60 hover:text-white'
                            }`}
                    >
                        <span className="material-symbols-outlined text-base">bolt</span>
                        <span>{t('user.myTeam.binder.powerupsTab', { count: powerups.length })}</span>
                    </button>

                    <button
                        onClick={() => setActiveSection('cosmetics')}
                        className={`font-headline font-black text-xs md:text-sm px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${activeSection === 'cosmetics'
                            ? 'bg-primary text-black shadow-[0_0_15px_rgba(20,241,149,0.3)]'
                            : 'bg-white/5 text-white/60 hover:text-white'
                            }`}
                    >
                        <span className="material-symbols-outlined text-base">palette</span>
                        <span>{t('user.myTeam.binder.cosmeticsTab', { count: cosmetics.length })}</span>
                    </button>
                </div>

                {activeSection === 'cards' && (
                    <div className="text-xs font-mono text-white/50">
                        {t('user.myTeam.binder.showingUnique', { count: filteredCards.length })}
                    </div>
                )}
            </div>

            {/* ── 1. CARDS COLLECTION ───────────────────────────────────────── */}
            {activeSection === 'cards' && (
                <div className="flex flex-col gap-6">
                    {/* Search & Filter Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="relative flex-1 min-w-[240px] max-w-md">
                            <span className="material-symbols-outlined absolute start-3 top-1/2 -translate-y-1/2 text-white/40 text-sm">
                                search
                            </span>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={t('user.myTeam.binder.searchPlaceholder')}
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-2 ps-9 pe-3 text-xs text-white placeholder-white/40 focus:outline-none focus:border-primary/50"
                            />
                        </div>

                        {/* Rarity & Position Filter Pills */}
                        <div className="flex flex-wrap items-center gap-2">
                            {/* Rarity Filters */}
                            <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/5">
                                <button
                                    onClick={() => setSelectedRarityFilter('ALL')}
                                    className={`text-[10px] font-headline font-bold px-2.5 py-1 rounded-lg transition-colors ${selectedRarityFilter === 'ALL'
                                        ? 'bg-white/20 text-white'
                                        : 'text-white/50 hover:text-white'
                                        }`}
                                >
                                    {t('user.myTeam.binder.rarities.all')}
                                </button>
                                <button
                                    onClick={() => setSelectedRarityFilter(4)}
                                    className={`text-[10px] font-headline font-bold px-2.5 py-1 rounded-lg transition-colors ${selectedRarityFilter === 4
                                        ? 'bg-fuchsia-500/30 text-fuchsia-300 border border-fuchsia-500/50'
                                        : 'text-fuchsia-400/60 hover:text-fuchsia-400'
                                        }`}
                                >
                                    {t('user.myTeam.binder.rarities.special')}
                                </button>
                                <button
                                    onClick={() => setSelectedRarityFilter(3)}
                                    className={`text-[10px] font-headline font-bold px-2.5 py-1 rounded-lg transition-colors ${selectedRarityFilter === 3
                                        ? 'bg-amber-500/30 text-amber-300 border border-amber-500/50'
                                        : 'text-amber-400/60 hover:text-amber-400'
                                        }`}
                                >
                                    {t('user.myTeam.binder.rarities.legend')}
                                </button>
                                <button
                                    onClick={() => setSelectedRarityFilter(2)}
                                    className={`text-[10px] font-headline font-bold px-2.5 py-1 rounded-lg transition-colors ${selectedRarityFilter === 2
                                        ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/50'
                                        : 'text-cyan-400/60 hover:text-cyan-400'
                                        }`}
                                >
                                    {t('user.myTeam.binder.rarities.rare')}
                                </button>
                                <button
                                    onClick={() => setSelectedRarityFilter(1)}
                                    className={`text-[10px] font-headline font-bold px-2.5 py-1 rounded-lg transition-colors ${selectedRarityFilter === 1
                                        ? 'bg-slate-500/30 text-slate-300 border border-slate-500/50'
                                        : 'text-slate-400/60 hover:text-slate-400'
                                        }`}
                                >
                                    {t('user.myTeam.binder.rarities.common')}
                                </button>
                            </div>

                            {/* Position Filters */}
                            <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/5">
                                {(['ALL', 'FWD', 'MID', 'DEF', 'GK'] as const).map((pos) => (
                                    <button
                                        key={pos}
                                        onClick={() => setSelectedPositionFilter(pos)}
                                        className={`text-[10px] font-headline font-bold px-2.5 py-1 rounded-lg transition-colors ${selectedPositionFilter === pos
                                            ? 'bg-primary text-black'
                                            : 'text-white/50 hover:text-white'
                                            }`}
                                    >
                                        {t(`user.myTeam.binder.positions.${pos}`)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Cards Grid */}
                    {filteredCards.length === 0 ? (
                        <div className="text-center py-24 bg-white/5 rounded-3xl border border-white/10 p-8">
                            <span className="material-symbols-outlined text-5xl text-white/30 mb-2">
                                style
                            </span>
                            <h3 className="font-headline font-bold text-lg text-white">{t('user.myTeam.binder.noCardsTitle')}</h3>
                            <p className="text-xs text-white/50 mt-1 max-w-sm mx-auto">
                                {t('user.myTeam.binder.noCardsSubtitle')}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
                            {filteredCards.map((playerCard) => (
                                <div key={playerCard.id} className="flex justify-center">
                                    <PlayerCardItem card={playerCard.card} quantity={playerCard.quantity} size="sm" showQuantity={true} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ── 2. POWERUPS INVENTORY ─────────────────────────────────────── */}
            {activeSection === 'powerups' && (
                <div>
                    {powerups.length === 0 ? (
                        <div className="text-center py-24 bg-white/5 rounded-3xl border border-white/10 p-8">
                            <span className="material-symbols-outlined text-5xl text-purple-400/40 mb-2">
                                bolt
                            </span>
                            <h3 className="font-headline font-bold text-lg text-white">{t('user.myTeam.binder.noPowerupsTitle')}</h3>
                            <p className="text-xs text-white/50 mt-1">
                                {t('user.myTeam.binder.noPowerupsSubtitle')}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                            {powerups.map((inv) => (
                                <div
                                    key={inv.id}
                                    className="rounded-2xl p-5 bg-white/5 border border-purple-500/30 flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-mono font-bold text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded-full">
                                                {t('user.myTeam.binder.boostBadge', { multiplier: inv.powerup?.multiplier })}
                                            </span>
                                            <span className="font-headline font-black text-xs text-primary px-2.5 py-0.5 rounded-full bg-primary/20 border border-primary/40">
                                                {t('user.myTeam.binder.ownedBadge', { count: inv.quantity })}
                                            </span>
                                        </div>
                                        <h4 className="font-headline font-bold text-base text-white mt-3">
                                            {inv.powerup?.name}
                                        </h4>
                                        <p className="text-xs text-white/60 mt-1">
                                            {inv.powerup?.description}
                                        </p>
                                    </div>
                                    <div className="mt-4 pt-3 border-t border-white/5 text-[10px] font-mono text-white/40">
                                        {t('user.myTeam.binder.autoActiveHint')}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ── 3. COSMETICS LOCKER ───────────────────────────────────────── */}
            {activeSection === 'cosmetics' && (
                <div>
                    {cosmetics.length === 0 ? (
                        <div className="text-center py-24 bg-white/5 rounded-3xl border border-white/10 p-8">
                            <span className="material-symbols-outlined text-5xl text-cyan-400/40 mb-2">
                                palette
                            </span>
                            <h3 className="font-headline font-bold text-lg text-white">{t('user.myTeam.binder.noCosmeticsTitle')}</h3>
                            <p className="text-xs text-white/50 mt-1">
                                {t('user.myTeam.binder.noCosmeticsSubtitle')}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                            {cosmetics.map((inv) => (
                                <div
                                    key={inv.id}
                                    className="rounded-2xl p-5 bg-white/5 border border-cyan-500/30 flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-mono font-bold text-cyan-300 bg-cyan-500/20 px-2 py-0.5 rounded-full">
                                                {t('user.myTeam.binder.collectedBadge')}
                                            </span>
                                            <span dir="ltr" className="font-headline font-black text-xs text-cyan-400 px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/40">
                                                x{inv.quantity}
                                            </span>
                                        </div>
                                        <h4 className="font-headline font-bold text-base text-white mt-3">
                                            {inv.cosmetic?.name}
                                        </h4>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
