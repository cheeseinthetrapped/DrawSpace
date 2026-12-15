# DrawSpace

A free multiplayer drawing game (Draw Me-style rounds) with a full drawing Studio. React + TypeScript + Vite + Zustand.

## Run
    npm install
    npm run dev        # http://localhost:5173
    npm run build

With no environment variables the app runs in **offline demo mode**: rooms are local and every other player is a simulated bot. The UI labels this ("Offline demo", "simulated").

## Real online rooms (Supabase)
1. Create a Supabase project.
2. Auth > Providers: enable **Anonymous sign-ins**.
3. SQL editor: run `supabase/schema.sql`.
4. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then restart `npm run dev`.

## Layout
- `src/model.ts` types and game modes. `src/store.ts` profile, gallery, rewards (persisted).
- `src/net/machine.ts` the room rules (ready, start, submit, vote, results). Host-authoritative.
- `src/net/local.ts` offline demo with bots. `src/net/supabase.ts` online rooms over Realtime Broadcast; the room creator's browser runs the machine.
- `src/engine/` drawing engine. `core.ts` is the prototype engine moved over as-is (`@ts-nocheck`); `index.ts` is the typed facade the screens use. One engine instance is shared by Studio and the game round.
- `src/*.tsx` screens: Home, Rooms, Lobby, Play (round + results), Misc (Studio, Gallery, Profile).

## Known limits
- Online: the host's browser is the server. If the host leaves, the room closes. Up to 6 players; drawings are sent as 600x400 JPEGs over Broadcast. Player identity in intents is not verified server-side, so treat it as a prototype, not a hardened service.
- The engine still needs to be split into typed modules; selection, transforms, text, gradients, reference windows, project import/export and rotation are not built yet.
- Community gallery, comments and follows are not built (Gallery shows your own saved drawings).
