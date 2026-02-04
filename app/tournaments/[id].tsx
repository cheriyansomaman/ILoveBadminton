import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { View, Text, StyleSheet, FlatList, RefreshControl, Pressable, Alert, TextInput } from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { api, Match, Tournament, Player, Team } from '@/services/api';
import { Colors } from '@/constants/Colors';
import MatchCard from '@/components/MatchCard';
import PlayerSelectModal from '@/components/PlayerSelectModal';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function TournamentDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [tournament, setTournament] = useState<Tournament | null>(null);
    const [matches, setMatches] = useState<Match[]>([]);
    const [players, setPlayers] = useState<Player[]>([]);
    const [teams, setTeams] = useState<Team[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    // Form State
    const [creatingMatch, setCreatingMatch] = useState(false);
    const [selectedTeamA, setSelectedTeamA] = useState<Player[]>([]);
    const [selectedTeamB, setSelectedTeamB] = useState<Player[]>([]);
    const [teamAName, setTeamAName] = useState('Team A');
    const [teamBName, setTeamBName] = useState('Team B');

    // Modal State
    const [modalVisible, setModalVisible] = useState(false);
    const [currentSelectingTeam, setCurrentSelectingTeam] = useState<'A' | 'B'>('A');

    const fetchData = async () => {
        if (typeof id !== 'string') return;
        try {
            const [tData, mData, pData, teamsData] = await Promise.all([
                api.getTournament(id),
                api.getMatchesByTournament(id),
                api.getPlayers(),
                api.getTeams()
            ]);
            setTournament(tData);
            setMatches(mData || []);
            setPlayers(pData || []);
            setTeams(teamsData || []);
        } catch (e) {
            console.error(e);
        }
    };

    const getTeamInfo = (teamId: string) => {
        const team = teams.find(t => t.id === teamId);
        if (!team) return { name: 'Unknown', players: '' };

        // Find player names
        const teamPlayers = players
            .filter(p => team.player_ids.includes(p.id!))
            .map(p => p.name)
            .join(' & ');

        return { name: team.name, players: teamPlayers };
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchData();
        setRefreshing(false);
    }, [id]);

    useEffect(() => {
        fetchData();
    }, [id]);

    const openPlayerSelect = (team: 'A' | 'B') => {
        setCurrentSelectingTeam(team);
        setModalVisible(true);
    };

    const handlePlayerSelect = (selected: Player[]) => {
        if (currentSelectingTeam === 'A') {
            setSelectedTeamA(selected);
        } else {
            setSelectedTeamB(selected);
        }
    };

    const handleDeleteTournament = async () => {
        Alert.alert(
            "Delete Tournament",
            "Are you sure? This will delete all matches too.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        if (typeof id === 'string') {
                            await api.deleteTournament(id);
                            router.back();
                        }
                    }
                }
            ]
        );
    };

    const handleDeleteMatch = async (matchId: string) => {
        Alert.alert(
            "Delete Match",
            "Are you sure?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        await api.deleteMatch(matchId);
                        fetchData();
                    }
                }
            ]
        );
    };

    const handleCreateMatch = async () => {
        if (selectedTeamA.length === 0 || selectedTeamB.length === 0) {
            Alert.alert("Error", "Please select players for both teams.");
            return;
        }
        if (typeof id !== 'string') return;

        setCreatingMatch(true);
        try {
            // Create Teams
            const tA = await api.createTeam({
                name: teamAName || 'Team A',
                player_ids: selectedTeamA.map(p => p.id!)
            });
            const tB = await api.createTeam({
                name: teamBName || 'Team B',
                player_ids: selectedTeamB.map(p => p.id!)
            });

            // Create Match
            await api.createMatch({
                tournament_id: id,
                team_a_id: tA.id,
                team_b_id: tB.id,
            });

            Alert.alert("Success", "Match created!");
            setSelectedTeamA([]);
            setSelectedTeamB([]);
            setTeamAName('Team A');
            setTeamBName('Team B');
            fetchData();
        } catch (e) {
            console.error(e);
            Alert.alert("Error", "Failed to create match");
        } finally {
            setCreatingMatch(false);
        }
    };

    if (!tournament) return <View style={styles.container}><Text style={{ color: '#fff' }}>Loading...</Text></View>;

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ title: tournament.name }} />

            <PlayerSelectModal
                visible={modalVisible}
                players={players}
                onClose={() => setModalVisible(false)}
                onSelect={handlePlayerSelect}
                title={`Select Players for Team ${currentSelectingTeam}`}
            />

            <FlatList
                ListHeaderComponent={
                    <View style={styles.header}>
                        <View style={styles.statusRow}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                {tournament.logo_url && (
                                    <Image source={{ uri: tournament.logo_url }} style={styles.tournamentLogo} />
                                )}
                                <View>
                                    <Text style={styles.date}>
                                        {new Date(tournament.start_date).toLocaleDateString()} - {new Date(tournament.end_date).toLocaleDateString()}
                                    </Text>
                                    <View style={[styles.badge, styles.badgeOngoing, { alignSelf: 'flex-start', marginTop: 5 }]}>
                                        <Text style={styles.badgeText}>{tournament.status}</Text>
                                    </View>
                                </View>
                            </View>
                            <Pressable onPress={handleDeleteTournament} style={styles.deleteBtn}>
                                <FontAwesome name="trash" size={20} color={Colors.dark.danger} />
                            </Pressable>
                        </View>

                        <View style={styles.formSection}>
                            <Text style={styles.sectionTitle}>Add New Match</Text>

                            {/* Team A Input */}
                            <View style={styles.teamInputGroup}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Team A Name"
                                    placeholderTextColor="#666"
                                    value={teamAName}
                                    onChangeText={setTeamAName}
                                />
                                <Pressable style={styles.teamSelectBtn} onPress={() => openPlayerSelect('A')}>
                                    <Text style={styles.teamSelectLabel}>Players</Text>
                                    <Text style={styles.teamSelectValue}>
                                        {selectedTeamA.length > 0 ? selectedTeamA.map(p => p.name).join(' & ') : 'Select Players'}
                                    </Text>
                                </Pressable>
                            </View>

                            <View style={styles.vsRow}>
                                <Text style={styles.vs}>VS</Text>
                            </View>

                            {/* Team B Input */}
                            <View style={styles.teamInputGroup}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Team B Name"
                                    placeholderTextColor="#666"
                                    value={teamBName}
                                    onChangeText={setTeamBName}
                                />
                                <Pressable style={styles.teamSelectBtn} onPress={() => openPlayerSelect('B')}>
                                    <Text style={styles.teamSelectLabel}>Players</Text>
                                    <Text style={styles.teamSelectValue}>
                                        {selectedTeamB.length > 0 ? selectedTeamB.map(p => p.name).join(' & ') : 'Select Players'}
                                    </Text>
                                </Pressable>
                            </View>

                            <Pressable
                                style={[styles.addButton, creatingMatch && { opacity: 0.5 }]}
                                onPress={handleCreateMatch}
                                disabled={creatingMatch}
                            >
                                <Text style={styles.addButtonText}>{creatingMatch ? 'Creating...' : 'Add Match'}</Text>
                            </Pressable>
                        </View>

                        <Text style={styles.sectionTitle}>Matches</Text>
                    </View>
                }
                data={matches}
                keyExtractor={(item) => item.id || Math.random().toString()}
                renderItem={({ item }) => {
                    const infoA = getTeamInfo(item.team_a_id);
                    const infoB = getTeamInfo(item.team_b_id);
                    return (
                        <View style={styles.matchRow}>
                            <View style={{ flex: 1 }}>
                                <MatchCard
                                    match={item}
                                    teamA={infoA.name}
                                    teamAPlayers={infoA.players}
                                    teamB={infoB.name}
                                    teamBPlayers={infoB.players}
                                />
                            </View>
                            <Pressable style={styles.deleteMatchBtn} onPress={() => handleDeleteMatch(item.id!)}>
                                <FontAwesome name="trash" size={16} color={Colors.dark.danger} />
                            </Pressable>
                        </View>
                    );
                }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.primary} />
                }
                contentContainerStyle={styles.list}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
    list: {
        padding: 20,
    },
    header: {
        marginBottom: 20,
    },
    statusRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    date: {
        color: '#888',
        fontSize: 14,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    badgeOngoing: {
        backgroundColor: 'rgba(0, 230, 118, 0.2)',
    },
    badgeText: {
        color: Colors.dark.primary,
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    deleteBtn: {
        padding: 10,
    },
    tournamentLogo: {
        width: 50,
        height: 50,
        borderRadius: 8,
        marginRight: 15,
        backgroundColor: '#333',
    },
    // Form Styles
    formSection: {
        backgroundColor: Colors.dark.surface,
        padding: 15,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#333',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.dark.text,
        marginBottom: 15,
    },
    inputRow: {
        marginBottom: 15,
    },
    teamInputGroup: {
        marginBottom: 10,
    },
    input: {
        backgroundColor: Colors.dark.background,
        color: Colors.dark.text,
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#333',
        marginBottom: 5,
    },
    vsRow: {
        alignItems: 'center',
        marginVertical: 10,
    },
    teamSelectBtn: {
        backgroundColor: Colors.dark.background,
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#333',
    },
    teamSelectLabel: {
        fontSize: 10,
        color: '#666',
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    teamSelectValue: {
        color: Colors.dark.text,
        fontSize: 14,
        fontWeight: 'bold',
    },
    vs: {
        color: '#666',
        marginHorizontal: 10,
        fontWeight: 'bold',
    },
    addButton: {
        backgroundColor: Colors.dark.secondary,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    addButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    matchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    deleteMatchBtn: {
        padding: 10,
        marginLeft: 5,
    }
});
