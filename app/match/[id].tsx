import { useLocalSearchParams } from 'expo-router';
import { View, Text, StyleSheet, Pressable, Alert, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import { api, Match, SetScore } from '@/services/api';
import { Colors } from '@/constants/Colors';

export default function MatchDetailScreen() {
    const { id } = useLocalSearchParams();
    const [match, setMatch] = useState<Match | null>(null);

    const fetchMatch = async () => {
        if (typeof id !== 'string') return;
        try {
            const data = await api.getMatch(id);
            setMatch(data);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchMatch();
    }, [id]);

    if (!match) return <View style={styles.container}><Text style={{ color: '#fff' }}>Loading...</Text></View>;

    const currentScore = match.scores.find(s => s.set_number === match.current_set) || { team_a_score: 0, team_b_score: 0, set_number: match.current_set };

    const updateScore = async (team: 'A' | 'B', delta: number) => {
        const newScores = [...match.scores];
        const setIdx = newScores.findIndex(s => s.set_number === match.current_set);

        if (setIdx === -1) return; // Should not happen

        if (team === 'A') newScores[setIdx].team_a_score += delta;
        else newScores[setIdx].team_b_score += delta;

        // Prevent negative
        if (newScores[setIdx].team_a_score < 0) newScores[setIdx].team_a_score = 0;
        if (newScores[setIdx].team_b_score < 0) newScores[setIdx].team_b_score = 0;

        const updatedMatch = { ...match, scores: newScores, status: 'Live' };
        // Optimistic update
        setMatch(updatedMatch);

        // API Call
        try {
            await api.updateMatchScore(match.id!, {
                scores: newScores,
                current_set: match.current_set,
                status: 'Live',
            });
        } catch (e) {
            console.error("Failed to update remote");
        }
    };

    const finishSet = async () => {
        // Logic to increment set number
        // Check if match finished (e.g. Best of 3)
        // For MVP: Just increment set number
        const newSet = match.current_set + 1;
        const newScores = [...match.scores, { set_number: newSet, team_a_score: 0, team_b_score: 0 }];

        await api.updateMatchScore(match.id!, {
            scores: newScores,
            current_set: newSet,
            status: 'Live',
        });
        fetchMatch();
    };

    const finishMatch = async (winnerId: string | undefined) => {
        await api.updateMatchScore(match.id!, {
            scores: match.scores,
            current_set: match.current_set,
            status: 'Finished',
            winner_id: winnerId,
        });
        fetchMatch();
        Alert.alert("Match Finished!");
    };

    return (
        <View style={styles.container}>
            <View style={styles.scoreboard}>
                <Text style={styles.tournamentName}>Tournament Match</Text>
                <Text style={styles.setLabel}>Set {match.current_set}</Text>

                <View style={styles.scoreRow}>
                    <View style={styles.teamBox}>
                        <Text style={styles.teamName}>Team A</Text>
                        <Text style={styles.bigScore}>{currentScore.team_a_score}</Text>
                        <View style={styles.controls}>
                            <Pressable onPress={() => updateScore('A', 1)} style={styles.btnPlus}><Text style={styles.btnText}>+</Text></Pressable>
                            <Pressable onPress={() => updateScore('A', -1)} style={styles.btnMinus}><Text style={styles.btnText}>-</Text></Pressable>
                        </View>
                    </View>

                    <View style={styles.teamBox}>
                        <Text style={styles.teamName}>Team B</Text>
                        <Text style={styles.bigScore}>{currentScore.team_b_score}</Text>
                        <View style={styles.controls}>
                            <Pressable onPress={() => updateScore('B', 1)} style={styles.btnPlus}><Text style={styles.btnText}>+</Text></Pressable>
                            <Pressable onPress={() => updateScore('B', -1)} style={styles.btnMinus}><Text style={styles.btnText}>-</Text></Pressable>
                        </View>
                    </View>
                </View>
            </View>

            <View style={styles.actions}>
                <Pressable style={styles.actionBtn} onPress={finishSet}>
                    <Text style={styles.actionBtnText}>Next Set</Text>
                </Pressable>
                <Pressable style={[styles.actionBtn, styles.finishBtn]} onPress={() => finishMatch(match.team_a_id)}>
                    <Text style={styles.actionBtnText}>Finish (A Wins)</Text>
                </Pressable>
                <Pressable style={[styles.actionBtn, styles.finishBtn]} onPress={() => finishMatch(match.team_b_id)}>
                    <Text style={styles.actionBtnText}>Finish (B Wins)</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
    scoreboard: {
        flex: 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scoreRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
        marginTop: 20,
    },
    teamBox: {
        alignItems: 'center',
    },
    teamName: {
        color: '#fff',
        fontSize: 20,
        marginBottom: 10,
    },
    bigScore: {
        color: Colors.dark.primary,
        fontSize: 80,
        fontWeight: 'bold',
    },
    tournamentName: {
        color: '#888',
        fontSize: 16,
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
    setLabel: {
        color: Colors.dark.text,
        fontSize: 18,
        marginTop: 10,
        fontWeight: '600',
    },
    controls: {
        flexDirection: 'row',
        marginTop: 20,
        gap: 10,
    },
    btnPlus: {
        backgroundColor: '#333',
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
    },
    btnMinus: {
        backgroundColor: '#222',
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#333',
    },
    btnText: {
        color: '#fff',
        fontSize: 24,
    },
    actions: {
        flex: 1,
        padding: 20,
        gap: 10,
    },
    actionBtn: {
        backgroundColor: Colors.dark.secondary,
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
    },
    finishBtn: {
        backgroundColor: Colors.dark.danger || '#FF1744',
    },
    actionBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    }
});
