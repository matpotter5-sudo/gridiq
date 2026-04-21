"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const navLinks = ["NFL", "Scores", "Players", "Teams", "Contracts"];

const quickSearches = [
  { name: "Patrick Mahomes", id: 18890 },
  { name: "Jerry Rice", id: null },
  { name: "Tom Brady", id: 13995 },
  { name: "Lamar Jackson", id: 20734 },
  { name: "Barry Sanders", id: null },
  { name: "Peyton Manning", id: null },
];

type ApiTeam = {
  Key: string;
  City: string;
  PrimaryColor?: string | null;
};

const historyEvents = [
  { date: "Apr 19, 1987", headline: "Reggie White records three sacks in USFL finale before NFL rise" },
  { date: "Apr 20, 1999", headline: "Ricky Williams headlines one of the most hyped draft weeks ever" },
  { date: "Apr 21, 2012", headline: "Peyton Manning begins a new chapter in Denver after Indy era" },
];

const topPassers = [
  "Tom Brady (89,214 yds)",
  "Drew Brees (80,358)",
  "Peyton Manning (71,940)",
  "Brett Favre (71,838)",
  "Patrick Mahomes (33,396+)",
];

export default function Home() {
  const [teams, setTeams] = useState<ApiTeam[]>([]);
  const [loadingTeams, setLoadingTeams] = useState(true);
  const [teamsError, setTeamsError] = useState<string | null>(null);

  useEffect(() => {
    const loadTeams = async () => {
      try {
        setLoadingTeams(true);
        setTeamsError(null);

        const response = await fetch("/api/teams");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.error ?? "Failed to fetch teams.");
        }

        setTeams(Array.isArray(data) ? data : []);
      } catch (error) {
        setTeamsError(
          error instanceof Error ? error.message : "Failed to load teams.",
        );
      } finally {
        setLoadingTeams(false);
      }
    };

    void loadTeams();
  }, []);

  const formatTeamColor = (primaryColor?: string | null) => {
    if (!primaryColor) return "#7a8099";
    return primaryColor.startsWith("#") ? primaryColor : `#${primaryColor}`;
  };

  return (
    <div className="min-h-screen bg-[#0a0c10] text-[#f0f2f8] antialiased">
      <nav className="sticky top-0 z-30 border-b border-white/10 bg-[#0a0c10]/90 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <div className="font-[family-name:var(--font-oswald)] text-2xl font-semibold tracking-wide">
            <span className="text-[#e8ff5a]">GRID</span>
            <span className="text-[#f0f2f8]">IQ</span>
          </div>
          <ul className="flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-[#7a8099] sm:gap-6">
            {navLinks.map((link) => (
              <li key={link}>
                <a className="transition-colors hover:text-[#e8ff5a]" href="#">
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-14 px-6 pb-14 pt-12 lg:px-10">
        <section className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#e8ff5a]">
            NFL Stats Intelligence
          </p>
          <h1 className="font-[family-name:var(--font-oswald)] text-5xl font-semibold leading-tight md:text-7xl">
            Know the game.
            <span className="block font-serif text-[0.8em] italic text-[#7a8099]">
              Inside and out.
            </span>
          </h1>
          <p className="mt-4 text-base text-[#7a8099] md:text-lg">
            Search any player, team, or moment in NFL history
          </p>

          <div className="mt-8 flex w-full items-center overflow-hidden rounded-full border border-white/10 bg-[#13161d] p-2 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
            <input
              className="h-14 flex-1 bg-transparent px-6 text-base text-[#f0f2f8] placeholder:text-[#7a8099] focus:outline-none"
              placeholder="Search a player, team, or ask a stat question..."
            />
            <button
              className="inline-flex h-14 items-center gap-2 rounded-full bg-[#e8ff5a] px-7 text-sm font-semibold uppercase tracking-[0.12em] text-[#0a0c10] transition hover:bg-[#dbf052]"
              type="button"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M21 21L16.65 16.65M18 11C18 14.866 14.866 18 11 18C7.13401 18 4 14.866 4 11C4 7.13401 7.13401 4 11 4C14.866 4 18 7.13401 18 11Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
              Search
            </button>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {quickSearches.map((player) => (
              player.id ? (
                <Link
                  key={player.name}
                  className="rounded-full border border-white/10 bg-[#13161d] px-4 py-2 text-sm text-[#f0f2f8] transition hover:border-[#e8ff5a]/60 hover:text-[#e8ff5a]"
                  href={`/players/${player.id}`}
                >
                  {player.name}
                </Link>
              ) : (
                <span
                  key={player.name}
                  className="rounded-full border border-white/10 bg-[#13161d] px-4 py-2 text-sm text-[#f0f2f8]"
                >
                  {player.name}
                </span>
              )
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.75fr_1fr]">
          <div className="rounded-2xl border border-white/10 bg-[#13161d] p-6 md:p-8">
            <h2 className="font-[family-name:var(--font-oswald)] text-3xl text-[#f0f2f8]">
              Browse by team
            </h2>
            <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
              {loadingTeams && (
                <p className="col-span-full text-sm text-[#7a8099]">
                  Loading teams...
                </p>
              )}
              {!loadingTeams && teamsError && (
                <p className="col-span-full text-sm text-[#ff6b35]">
                  {teamsError}
                </p>
              )}
              {!loadingTeams &&
                !teamsError &&
                teams.map((team) => (
                  <button
                    key={team.Key}
                    className="flex flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#0f1218] px-3 py-3 text-sm font-semibold text-[#f0f2f8] transition hover:border-white/25"
                    type="button"
                  >
                    <span
                      className="mb-1 h-2 w-2 rounded-full"
                      style={{ backgroundColor: formatTeamColor(team.PrimaryColor) }}
                    />
                    <span>{team.Key}</span>
                    <span className="text-[11px] font-normal text-[#7a8099]">
                      {team.City}
                    </span>
                  </button>
                ))}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#13161d] p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[#7a8099]">Stat of the day</p>
              <p className="mt-3 font-[family-name:var(--font-oswald)] text-5xl text-[#e8ff5a]">99.5</p>
              <p className="mt-3 text-sm leading-6 text-[#f0f2f8]">
                Career sacks by Bruce Smith — NFL all-time sack leader
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#13161d] p-6">
              <p className="font-[family-name:var(--font-oswald)] text-2xl">This week in NFL history</p>
              <ul className="mt-4 space-y-4">
                {historyEvents.map((event) => (
                  <li key={event.date} className="border-l-2 border-[#ff6b35] pl-3">
                    <p className="text-xs uppercase tracking-[0.12em] text-[#7a8099]">{event.date}</p>
                    <p className="mt-1 text-sm leading-6 text-[#f0f2f8]">{event.headline}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#13161d] p-6">
              <p className="font-[family-name:var(--font-oswald)] text-2xl">Top passers all-time</p>
              <ol className="mt-4 space-y-3 text-sm text-[#f0f2f8]">
                {topPassers.map((player, index) => (
                  <li key={player} className="flex items-center justify-between gap-3">
                    <span className="text-[#7a8099]">{index + 1}.</span>
                    <span className="flex-1">{player}</span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
