import Constants from 'expo-constants';

// Dynamically determine the host URL
// On Android Emulator, "localhost" maps to 10.0.2.2 usually, but getting the host IP from expo-constants is safer.
// On Physical Device, we MUST use the LAN IP of the computer running the server.
const debuggerHost = Constants.expoConfig?.hostUri || Constants.manifest?.debuggerHost;
const localhost = debuggerHost?.split(':')[0];

const API_REF = localhost ? `http://${localhost}:8080/api` : 'http://localhost:8080/api';

const API_URL = API_REF;
console.log("API URL configured to:", API_URL);

export interface Player {
    id?: string;
    name: string;
    photo_url?: string;
}

export interface Team {
    id?: string;
    name: string;
    player_ids: string[];
}

export interface Tournament {
    id?: string;
    name: string;
    logo_url?: string;
    start_date: string;
    end_date: string;
    match_points: number;
    status: 'Planned' | 'Ongoing' | 'Completed';
}

export interface SetScore {
    set_number: number;
    team_a_score: number;
    team_b_score: number;
}

export interface Match {
    id?: string;
    tournament_id: string;
    team_a_id: string;
    team_b_id: string;
    scores: SetScore[];
    current_set: number;
    status: 'Scheduled' | 'Live' | 'Finished';
    winner_id?: string;
    start_time?: string;
    end_time?: string;
}

export const api = {
    // Tournaments
    getTournaments: async () => {
        const res = await fetch(`${API_URL}/tournaments`);
        return res.json();
    },
    createTournament: async (data: Partial<Tournament>) => {
        const res = await fetch(`${API_URL}/tournaments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return res.json();
    },
    getTournament: async (id: string) => {
        const res = await fetch(`${API_URL}/tournaments/${id}`);
        return res.json();
    },

    // Matches
    createMatch: async (data: Partial<Match>) => {
        const res = await fetch(`${API_URL}/matches`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return res.json();
    },
    getMatch: async (id: string) => {
        const res = await fetch(`${API_URL}/matches/${id}`);
        return res.json();
    },
    getMatchesByTournament: async (tournamentId: string) => {
        const res = await fetch(`${API_URL}/matches/tournament/${tournamentId}`);
        return res.json();
    },
    updateMatchScore: async (id: string, data: any) => {
        const res = await fetch(`${API_URL}/matches/${id}/score`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return res.json();
    },

    // Players & Teams
    getPlayers: async () => {
        const res = await fetch(`${API_URL}/players`);
        return res.json();
    },
    createPlayer: async (data: { name: string; photo_url?: string }) => {
        const res = await fetch(`${API_URL}/players`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return res.json();
    },
    getTeams: async () => {
        const res = await fetch(`${API_URL}/teams`);
        return res.json();
    },
    // ... createTeam ... use original ...
    createTeam: async (data: Partial<Team>) => {
        const res = await fetch(`${API_URL}/teams`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return res.json();
    },

    // Updates & Deletes
    updateTournament: async (id: string, data: Partial<Tournament>) => {
        const res = await fetch(`${API_URL}/tournaments/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return res.json();
    },
    deleteTournament: async (id: string) => {
        const res = await fetch(`${API_URL}/tournaments/${id}`, {
            method: 'DELETE',
        });
        return res.json();
    },
    deleteMatch: async (id: string) => {
        const res = await fetch(`${API_URL}/matches/${id}`, {
            method: 'DELETE',
        });
        return res.json();
    },
    updatePlayer: async (id: string, data: { name?: string; photo_url?: string }) => {
        const res = await fetch(`${API_URL}/players/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return res.json();
    },
    deletePlayer: async (id: string) => {
        const res = await fetch(`${API_URL}/players/${id}`, {
            method: 'DELETE',
        });
        return res.json();
    },
};
