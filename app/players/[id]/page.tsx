"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

type Player = {
  PlayerID: number;
  Name: string;
  FirstName?: string;
  LastName?: string;
  EspnPlayerID?: number | null;
  Team?: string;
  PrimaryColor?: string | null;
  Position?: string;
  PhotoUrl?: string | null;
  Height?: string | number | null;
  Weight?: number | null;
  Age?: number | null;
  College?: string | null;
  DraftYear?: number | null;
  DraftRound?: number | null;
  DraftPick?: number | null;
  Experience?: number | null;
};

type PlayerStats = Record<string, number | string | null | undefined>;

function valueOrDash(value: unknown) {
  return value === null || value === undefined || value === "" ? "-" : String(value);
}

function getKeyStatCards(position: string | undefined, stats: PlayerStats) {
  const pos = position?.toUpperCase() ?? "";

  if (pos === "QB") {
    return [
      { label: "Passing Yards", value: valueOrDash(stats.PassingYards) },
      { label: "Passing TDs", value: valueOrDash(stats.PassingTouchdowns) },
      { label: "Completions", value: valueOrDash(stats.PassingCompletions) },
      { label: "QB Rating", value: valueOrDash(stats.PassingRating) },
    ];
  }

  if (pos === "RB") {
    return [
      { label: "Rushing Yards", value: valueOrDash(stats.RushingYards) },
      { label: "Rushing TDs", value: valueOrDash(stats.RushingTouchdowns) },
      { label: "Carries", value: valueOrDash(stats.RushingAttempts) },
      { label: "Yards/Carry", value: valueOrDash(stats.RushingYardsPerAttempt) },
    ];
  }

  if (pos === "WR" || pos === "TE") {
    return [
      { label: "Receptions", value: valueOrDash(stats.Receptions) },
      { label: "Receiving Yards", value: valueOrDash(stats.ReceivingYards) },
      { label: "Receiving TDs", value: valueOrDash(stats.ReceivingTouchdowns) },
      { label: "Avg/Catch", value: valueOrDash(stats.ReceivingYardsPerReception) },
    ];
  }

  return [
    { label: "Games", value: valueOrDash(stats.Games) },
    { label: "Tackles", value: valueOrDash(stats.Tackles) },
    { label: "Sacks", value: valueOrDash(stats.Sacks) },
    { label: "Interceptions", value: valueOrDash(stats.Interceptions) },
  ];
}

export default function PlayerProfilePage() {
  const params = useParams<{ id: string }>();
  const playerId = params.id;

  const [player, setPlayer] = useState<Player | null>(null);
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [noStatsMessage, setNoStatsMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const [photoFallbackStage, setPhotoFallbackStage] = useState<"sportsdata" | "espn" | "initials">("sportsdata");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        setNoStatsMessage(null);

        const [playerResponse, statsResponse] = await Promise.all([
          fetch(`/api/player/${playerId}`),
          fetch(`/api/player-stats/${playerId}`),
        ]);

        const playerData = await playerResponse.json();
        const statsData = await statsResponse.json();

        if (!playerResponse.ok) {
          throw new Error(playerData?.error ?? "Failed to fetch player profile.");
        }
        if (!statsResponse.ok) {
          throw new Error(statsData?.error ?? "Failed to fetch player stats.");
        }

        setPlayer(playerData);
        if (statsData?.message) {
          setStats(null);
          setNoStatsMessage(String(statsData.message));
        } else {
          setStats(statsData ?? {});
        }
      } catch (fetchError) {
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Unable to load player profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (playerId) {
      void loadProfile();
    }
  }, [playerId]);

  useEffect(() => {
    if (!player) {
      setPhotoSrc(null);
      return;
    }

    setPhotoFallbackStage("sportsdata");

    if (player.PhotoUrl) {
      setPhotoSrc(player.PhotoUrl);
      return;
    }

    if (player.EspnPlayerID) {
      setPhotoFallbackStage("espn");
      setPhotoSrc(
        `https://a.espncdn.com/i/headshots/nfl/players/full/${player.EspnPlayerID}.png`,
      );
      return;
    }

    setPhotoFallbackStage("initials");
    setPhotoSrc(null);
  }, [player]);

  const keyStats = useMemo(
    () => getKeyStatCards(player?.Position, stats ?? {}),
    [player?.Position, stats],
  );

  const seasonRows = useMemo(
    () => [
      { label: "Games", value: valueOrDash(stats?.Games) },
      { label: "Started", value: valueOrDash(stats?.Started) },
      { label: "Passing Yards", value: valueOrDash(stats?.PassingYards) },
      { label: "Passing TDs", value: valueOrDash(stats?.PassingTouchdowns) },
      { label: "Rushing Yards", value: valueOrDash(stats?.RushingYards) },
      { label: "Rushing TDs", value: valueOrDash(stats?.RushingTouchdowns) },
      { label: "Receptions", value: valueOrDash(stats?.Receptions) },
      { label: "Receiving Yards", value: valueOrDash(stats?.ReceivingYards) },
      { label: "Receiving TDs", value: valueOrDash(stats?.ReceivingTouchdowns) },
      { label: "Fantasy Points", value: valueOrDash(stats?.FantasyPoints) },
    ],
    [stats],
  );
  const statsYear = useMemo(() => {
    const year = stats?.StatsYear;
    if (typeof year === "number") return year;
    if (typeof year === "string" && year.trim() !== "") return year;
    return "2024";
  }, [stats]);

  const playerInitials = useMemo(() => {
    const first = player?.FirstName?.charAt(0) ?? "";
    const last = player?.LastName?.charAt(0) ?? "";
    const initials = `${first}${last}`.trim();
    return initials || player?.Name?.charAt(0) || "NFL";
  }, [player]);

  const avatarColor = useMemo(() => {
    const teamColor = player?.PrimaryColor;
    if (!teamColor) return "#1f2937";
    return teamColor.startsWith("#") ? teamColor : `#${teamColor}`;
  }, [player?.PrimaryColor]);

  const handlePhotoError = () => {
    if (photoFallbackStage === "sportsdata" && player?.EspnPlayerID) {
      setPhotoFallbackStage("espn");
      setPhotoSrc(
        `https://a.espncdn.com/i/headshots/nfl/players/full/${player.EspnPlayerID}.png`,
      );
      return;
    }
    setPhotoFallbackStage("initials");
    setPhotoSrc(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0c10] px-6 py-10 text-[#f0f2f8] lg:px-10">
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        {loading && (
          <div className="rounded-2xl border border-white/10 bg-[#13161d] p-6 text-[#7a8099]">
            Loading player profile...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-white/10 bg-[#13161d] p-6 text-[#ff6b35]">
            {error}
          </div>
        )}

        {!loading && !error && player && (
          <>
            <section className="rounded-2xl border border-white/10 bg-[#13161d] p-6 md:p-8">
              <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
                {photoSrc && photoFallbackStage !== "initials" ? (
                  <img
                    alt={player.Name}
                    className="h-32 w-32 rounded-2xl border border-white/10 object-cover"
                    onError={handlePhotoError}
                    src={photoSrc}
                  />
                ) : (
                  <div
                    className="flex h-32 w-32 items-center justify-center rounded-full border border-white/10 text-3xl font-semibold text-[#f0f2f8]"
                    style={{ backgroundColor: avatarColor }}
                  >
                    {playerInitials}
                  </div>
                )}

                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-[#e8ff5a]">
                    Player Profile
                  </p>
                  <h1 className="mt-2 font-[family-name:var(--font-oswald)] text-4xl md:text-5xl">
                    {player.Name}
                  </h1>
                  <p className="mt-2 text-[#7a8099]">
                    {valueOrDash(player.Team)} • {valueOrDash(player.Position)}
                  </p>
                </div>
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-4">
              {keyStats.map((stat) => (
                <article
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-[#13161d] p-5"
                >
                  <p className="text-xs uppercase tracking-[0.16em] text-[#7a8099]">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-[family-name:var(--font-oswald)] text-4xl text-[#e8ff5a]">
                    {stat.value}
                  </p>
                </article>
              ))}
            </section>

            <section className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
              <article className="rounded-2xl border border-white/10 bg-[#13161d] p-6">
                <h2 className="font-[family-name:var(--font-oswald)] text-2xl">
                  Player Info
                </h2>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-[#7a8099]">Height</dt>
                    <dd>{valueOrDash(player.Height)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">Weight</dt>
                    <dd>{valueOrDash(player.Weight)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">Age</dt>
                    <dd>{valueOrDash(player.Age)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">College</dt>
                    <dd>{valueOrDash(player.College)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">Draft Year</dt>
                    <dd>{valueOrDash(player.DraftYear)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">Draft Round</dt>
                    <dd>{valueOrDash(player.DraftRound)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">Draft Pick</dt>
                    <dd>{valueOrDash(player.DraftPick)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">Experience</dt>
                    <dd>{valueOrDash(player.Experience)}</dd>
                  </div>
                </dl>
              </article>

              <article className="rounded-2xl border border-white/10 bg-[#13161d] p-6">
                <h2 className="font-[family-name:var(--font-oswald)] text-2xl">
                  Season Stats ({statsYear})
                </h2>
                {noStatsMessage ? (
                  <div className="mt-4 rounded-xl border border-white/10 bg-[#0f1218] p-4">
                    <p className="text-sm text-[#7a8099]">
                      No 2024 stats available for this player yet
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <tbody>
                        {seasonRows.map((row) => (
                          <tr key={row.label} className="border-b border-white/10 last:border-b-0">
                            <td className="py-2 pr-4 text-[#7a8099]">{row.label}</td>
                            <td className="py-2 text-right font-medium">{row.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </article>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
