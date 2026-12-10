import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '@/components/ui/Buttons/Button';
import { useCreateCompetitionSeasonMutation, useGetSeasonsQuery, useGetTeamsQuery } from '@/store/apis';
import { showToast } from '@/utils/toast';
import Modal from '@/components/ui/Modals';

interface CreateCompetitionSeasonModalProps {
    isOpen: boolean;
    onClose: () => void;
    competitionId: number;
    competitionName: string;
}

export default function CreateCompetitionSeasonModal({
    isOpen,
    onClose,
    competitionId,
    competitionName,
}: CreateCompetitionSeasonModalProps) {
    const { t } = useTranslation();
    const [selectedSeasonId, setSelectedSeasonId] = useState<number | ''>('');
    const [selectedWinnerTeamId, setSelectedWinnerTeamId] = useState<number | ''>('');

    // Fetch seasons list
    const { data: seasonsResponse, isLoading: isSeasonsLoading } = useGetSeasonsQuery({ per_page: 100 });
    const seasons = seasonsResponse?.data?.items || [];

    // Fetch teams for optional winner selection
    const { data: teamsResponse, isLoading: isTeamsLoading } = useGetTeamsQuery({ per_page: 100 });
    const teams = teamsResponse?.data?.items || [];

    const [createCompetitionSeason, { isLoading: isSubmitting }] = useCreateCompetitionSeasonMutation();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedSeasonId) {
            showToast.error(t('admin.modals.validationError'), t('admin.competitions.details.selectSeasonRequired'));
            return;
        }

        try {
            await createCompetitionSeason({
                competition_id: competitionId,
                season_id: Number(selectedSeasonId),
                winner_team_id: selectedWinnerTeamId ? Number(selectedWinnerTeamId) : undefined,
            }).unwrap();

            showToast.success(t('admin.competitions.details.seasonAddedTitle'), t('admin.competitions.details.seasonAddedDesc', { name: competitionName }));
            onClose();
            setSelectedSeasonId('');
            setSelectedWinnerTeamId('');
        } catch (err: any) {
            showToast.error(t('admin.modals.operationFailed'), err.data?.message || t('admin.competitions.details.seasonAddFailed'));
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('admin.competitions.details.createSeasonModalTitle', { name: competitionName })}>
            <form onSubmit={handleSubmit} className="space-y-6 pt-2">
                {/* Season Select */}
                <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2">
                        {t('admin.competitions.details.selectSeasonLabel')} <span className="text-rose-400">*</span>
                    </label>
                    {isSeasonsLoading ? (
                        <div className="h-10 bg-white/5 animate-pulse rounded-xl" />
                    ) : (
                        <select
                            value={selectedSeasonId}
                            onChange={(e) => setSelectedSeasonId(e.target.value ? Number(e.target.value) : '')}
                            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-accent-cyan/50 transition-colors"
                            required
                        >
                            <option value="" className="bg-[#0b0e17] text-white">
                                {t('admin.modals.selectSeason')}
                            </option>
                            {seasons.map((season) => (
                                <option key={season.id} value={season.id} className="bg-[#0b0e17] text-white">
                                    {season.name} ({season.start_year} - {season.end_year})
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                {/* Optional Winner Team */}
                <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2">
                        {t('admin.competitions.details.winnerOptionalLabel')}
                    </label>
                    {isTeamsLoading ? (
                        <div className="h-10 bg-white/5 animate-pulse rounded-xl" />
                    ) : (
                        <select
                            value={selectedWinnerTeamId}
                            onChange={(e) => setSelectedWinnerTeamId(e.target.value ? Number(e.target.value) : '')}
                            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-accent-cyan/50 transition-colors"
                        >
                            <option value="" className="bg-[#0b0e17] text-white">
                                {t('admin.competitions.details.noWinnerAssignedYet')}
                            </option>
                            {teams.map((team) => (
                                <option key={team.id} value={team.id} className="bg-[#0b0e17] text-white">
                                    {team.name} {team.abbr ? `(${team.abbr})` : ''}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                    <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                        {t('common.cancel')}
                    </Button>
                    <Button type="submit" variant="primary" isLoading={isSubmitting}>
                        {t('admin.seasons.createBtn')}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
