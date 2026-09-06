import { UserPlayerCard } from "@/types";

interface PackPlayerCardProps {
    card: UserPlayerCard | Partial<UserPlayerCard>;
    size?: 'sm' | 'md' | 'lg' | 'pitch';
    isFlipped?: boolean;
    onClick?: () => void;
    showQuantity?: boolean;
    className?: string;
    isSelected?: boolean;
}

export default function PackPlayerCard({
    card,
    size = 'md',
    isFlipped = false,
    onClick,
    showQuantity = false,
    className = '',
    isSelected = false,
}: PackPlayerCardProps) {
    const { img_src, rarity, position, event, player } = card;
    const allowed = true;
    return (
        <div className="">
            <div
                className={`relative font-heading w-35 h-45 font-bold font-var-heading-500  rounded-lg ${!allowed ? 'opacity-60' : ''}`}
                style={{
                    backgroundImage: `linear-gradient(90deg, ${event?.theme_color}, ${event?.theme_color} 19%, ${event?.theme_color} 31%, ${event?.theme_color} 61%)`,
                }}
            >
                {/* Background pattern layer (optional overlay) */}
                <div className="absolute inset-0 opacity-80 bg-[url('/main/pattern.svg')] bg-no-repeat bg-top bg-cover" />

                {/* Player Image */}
                <img
                    src={img_src ?? ""}
                    alt="a"
                    className="absolute bottom-0 w-full object-cover h-5/6"
                />

                {/* Top Gradient overlay */}
                <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/70 to-transparent z-10" />

                {/* Player Info */}
                <div className="absolute bottom-0 left-0 right-0 z-20 text-white backdrop-blur-md bg-black/30 box-shadow-custom">
                    <div className="text-lg font-bold leading-tight pt-1 px-2 text-center mb-1">{player?.name}</div>
                    {player?.name !== null &&
                        <div className="bg-secondary text-white px-2 py-[2px] text-center font-heading font-bold font-var-heading-500">{player?.name}</div>
                    }
                </div>
                <div className="absolute top-0 w-8 h-full bottom-0 left-2 text-center z-15 text-white backdrop-blur-md bg-black/30 box-shadow-custom">
                    {/* <div className="items-center py-2">
                    <img
                        src={player?.country?.img_src}
                        alt={player?.country?.code}
                        loading="lazy"
                        className="w-full"
                    />
                    <p className={`${posBackground}`}>{posName}</p>
                    <p className="mb-1">#{shirtNumber}</p>
                </div> */}
                </div>
                <div className="absolute top-0 w-6 h-full bottom-0 right-0 text-center z-15 text-white">
                    <div className="items-center text-center">
                        {allowed || ''}
                    </div>
                </div>

                {/* Border/Frame */}
                <div className={`absolute inset-0 border-1 border-[#000] rounded-lg z-30 pointer-events-none`} />
            </div>
        </div>
    )
}