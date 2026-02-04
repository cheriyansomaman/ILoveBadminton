import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Colors } from '@/constants/Colors';
import { Match, Team, Player } from '@/services/api';
import { Link } from 'expo-router';

interface MatchCardProps {
    match: Match;
    teamA?: string;
    teamAPlayers?: string;
    teamB?: string;
    teamBPlayers?: string;
}

export default function MatchCard({ match, teamA, teamAPlayers, teamB, teamBPlayers }: MatchCardProps) {
    const currentScore = match.scores.find(s => s.set_number === match.current_set) || { team_a_score: 0, team_b_score: 0 };
    const isLive = match.status === 'Live';

    return (
        <Link href={`/match/${match.id}`} asChild>
            <Pressable style={styles.card}>
                <View style={styles.header}>
                    <Text style={styles.status}>{match.status.toUpperCase()}</Text>
                    {isLive && <View style={styles.liveIndicator} />}
                </View>

                <View style={styles.row}>
                    <View style={styles.teamContainer}>
                        <Text style={styles.teamName}>{teamA || 'Team A'}</Text>
                        {teamAPlayers && <Text style={styles.players}>{teamAPlayers}</Text>}
                        <Text style={styles.score}>{currentScore.team_a_score}</Text>
                    </View>

                    <View style={styles.vsContainer}>
                        <Text style={styles.vs}>VS</Text>
                        <Text style={styles.setInfo}>Set {match.current_set}</Text>
                    </View>

                    <View style={styles.teamContainer}>
                        <Text style={styles.teamName}>{teamB || 'Team B'}</Text>
                        {teamBPlayers && <Text style={styles.players}>{teamBPlayers}</Text>}
                        <Text style={styles.score}>{currentScore.team_b_score}</Text>
                    </View>
                </View>
            </Pressable>
        </Link>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.dark.surface,
        padding: 20,
        borderRadius: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#333',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
        alignItems: 'center',
    },
    status: {
        color: '#888',
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 1,
    },
    liveIndicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.dark.primary,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    teamContainer: {
        flex: 1,
        alignItems: 'center',
    },
    teamName: {
        color: Colors.dark.text,
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
        textAlign: 'center',
    },
    players: {
        color: '#888',
        fontSize: 12,
        textAlign: 'center',
        marginBottom: 8,
    },
    score: {
        color: Colors.dark.primary,
        fontSize: 32,
        fontWeight: 'bold',
    },
    vsContainer: {
        width: 60,
        alignItems: 'center',
    },
    vs: {
        color: '#666',
        fontSize: 12,
        fontWeight: 'bold',
    },
    setInfo: {
        color: '#888',
        fontSize: 10,
        marginTop: 4,
    }
});
