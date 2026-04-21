"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

type Player = {
  id: string;
  firstName: string;
  lastName: string;
  team: string;
  position: string;
  height: string;
  weight: number;
  age: number;
  college: string;
  draftYear: number;
  draftRound: number;
  draftPick: number;
  experience: number;
  espnHeadshotId: number;
};

type PlayerStats = {
  statsYear?: number;
  passingYards?: number;
  passingTouchdowns?: number;
  passingCompletions?: number;
  passingAttempts?: number;
  passingRating?: number;
  rushingYards?: number;
  rushingTouchdowns?: number;
  interceptions?: number;
  carries?: number;
  yardsPerCarry?: number;
  receptions?: number;
  receivingYards?: number;
  receivingTouchdowns?: number;
  yardsPerReception?: number;
  longestReception?: number;
  tackles?: number;
  sacks?: number;
  forcedFumbles?: number;
};

function valueOrDash(value: unknown) {
  return value === null || value === undefined || value === "" ? "-" : String(value);
}

function getKeyStatCards(position: string | undefined, stats: PlayerStats) {
  const pos = position?.toUpperCase() ?? "";

  if (pos === "QB") {
    return [
      { label: "Passing Yards", value: valueOrDash(stats.passingYards) },
      { label: "Passing TDs", value: valueOrDash(stats.passingTouchdowns) },
      { label: "Completions", value: valueOrDash(stats.passingCompletions) },
      { label: "QB Rating", value: valueOrDash(stats.passingRating) },
    ];
  }

  if (pos === "RB") {
    return [
      { label: "Rushing Yards", value: valueOrDash(stats.rushingYards) },
      { label: "Rushing TDs", value: valueOrDash(stats.rushingTouchdowns) },
      { label: "Carries", value: valueOrDash(stats.carries) },
      { label: "Yards/Carry", value: valueOrDash(stats.yardsPerCarry) },
    ];
  }

  if (pos === "WR" || pos === "TE") {
    return [
      { label: "Receptions", value: valueOrDash(stats.receptions) },
      { label: "Receiving Yards", value: valueOrDash(stats.receivingYards) },
      { label: "Receiving TDs", value: valueOrDash(stats.receivingTouchdowns) },
      { label: "Avg/Catch", value: valueOrDash(stats.yardsPerReception) },
    ];
  }

  return [
    { label: "Tackles", value: valueOrDash(stats.tackles) },
    { label: "Sacks", value: valueOrDash(stats.sacks) },
    { label: "Interceptions", value: valueOrDash(stats.interceptions) },
    { label: "Forced Fumbles", value: valueOrDash(stats.forcedFumbles) },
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
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        setNoStatsMessage(null);
        setPhotoFailed(false);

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

  const keyStats = useMemo(
    () => getKeyStatCards(player?.position, stats ?? {}),
    [player?.position, stats],
  );

  const seasonRows = useMemo(() => {
    const pos = player?.position?.toUpperCase() ?? "";
    if (pos === "QB") {
      return [
        { label: "Passing Yards", value: valueOrDash(stats?.passingYards) },
        { label: "Passing TDs", value: valueOrDash(stats?.passingTouchdowns) },
        { label: "Completions", value: valueOrDash(stats?.passingCompletions) },
        { label: "Attempts", value: valueOrDash(stats?.passingAttempts) },
        { label: "Rating", value: valueOrDash(stats?.passingRating) },
        { label: "Rushing Yards", value: valueOrDash(stats?.rushingYards) },
        { label: "Rushing TDs", value: valueOrDash(stats?.rushingTouchdowns) },
        { label: "Interceptions", value: valueOrDash(stats?.interceptions) },
      ];
    }
    if (pos === "RB") {
      return [
        { label: "Rushing Yards", value: valueOrDash(stats?.rushingYards) },
        { label: "Rushing TDs", value: valueOrDash(stats?.rushingTouchdowns) },
        { label: "Carries", value: valueOrDash(stats?.carries) },
        { label: "Yards/Carry", value: valueOrDash(stats?.yardsPerCarry) },
        { label: "Receptions", value: valueOrDash(stats?.receptions) },
        { label: "Receiving Yards", value: valueOrDash(stats?.receivingYards) },
      ];
    }
    if (pos === "WR" || pos === "TE") {
      return [
        { label: "Receptions", value: valueOrDash(stats?.receptions) },
        { label: "Receiving Yards", value: valueOrDash(stats?.receivingYards) },
        { label: "Receiving TDs", value: valueOrDash(stats?.receivingTouchdowns) },
        { label: "Yards/Reception", value: valueOrDash(stats?.yardsPerReception) },
        { label: "Long Reception", value: valueOrDash(stats?.longestReception) },
      ];
    }
    return [
      { label: "Tackles", value: valueOrDash(stats?.tackles) },
      { label: "Sacks", value: valueOrDash(stats?.sacks) },
      { label: "Interceptions", value: valueOrDash(stats?.interceptions) },
      { label: "Forced Fumbles", value: valueOrDash(stats?.forcedFumbles) },
    ];
  }, [player?.position, stats]);

  const espnHeadshotUrl = useMemo(() => {
    if (!player?.espnHeadshotId) return null;
    return `https://a.espncdn.com/i/headshots/nfl/players/full/${player.espnHeadshotId}.png`;
  }, [player?.espnHeadshotId]);

  const playerInitials = useMemo(() => {
    const first = player?.firstName?.charAt(0) ?? "";
    const last = player?.lastName?.charAt(0) ?? "";
    const initials = `${first}${last}`.toUpperCase();
    return initials || "NFL";
  }, [player?.firstName, player?.lastName]);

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
                {!photoFailed && espnHeadshotUrl ? (
                  <img
                    alt={`${player.firstName} ${player.lastName}`}
                    className="h-32 w-32 rounded-2xl border border-white/10 object-cover"
                    onError={() => setPhotoFailed(true)}
                    src={espnHeadshotUrl}
                  />
                ) : (
                  <div
                    className="flex h-32 w-32 items-center justify-center rounded-full border border-white/10 bg-[#2a2e3a] text-3xl font-semibold text-[#f0f2f8]"
                  >
                    {playerInitials}
                  </div>
                )}

                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-[#e8ff5a]">
                    Player Profile
                  </p>
                  <h1 className="mt-2 font-[family-name:var(--font-oswald)] text-4xl md:text-5xl">
                    {player.firstName} {player.lastName}
                  </h1>
                  <p className="mt-2 text-[#7a8099]">
                    {valueOrDash(player.team)} • {valueOrDash(player.position)}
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
                    <dd>{valueOrDash(player.height)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">Weight</dt>
                    <dd>{valueOrDash(player.weight)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">Age</dt>
                    <dd>{valueOrDash(player.age)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">College</dt>
                    <dd>{valueOrDash(player.college)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">Draft Year</dt>
                    <dd>{valueOrDash(player.draftYear)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">Draft Round</dt>
                    <dd>{valueOrDash(player.draftRound)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">Draft Pick</dt>
                    <dd>{valueOrDash(player.draftPick)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#7a8099]">Experience</dt>
                    <dd>{valueOrDash(player.experience)}</dd>
                  </div>
                </dl>
              </article>

              <article className="rounded-2xl border border-white/10 bg-[#13161d] p-6">
                <h2 className="font-[family-name:var(--font-oswald)] text-2xl">
                  Season Stats ({stats?.statsYear ?? 2024})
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
