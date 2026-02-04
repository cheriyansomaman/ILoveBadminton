import { StyleSheet, TextInput, ScrollView, Alert, Pressable, Image, Animated } from 'react-native';
import { Text, View } from '@/components/Themed';
import { useState, useEffect, useRef } from 'react';
import { api, Player } from '@/services/api';
import { Colors } from '@/constants/Colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function AdminScreen() {
    const [tournamentName, setTournamentName] = useState('');
    const [matchPoints, setMatchPoints] = useState('21');
    const [tournamentLogo, setTournamentLogo] = useState('');

    const [playerName, setPlayerName] = useState('');
    const [playerPhoto, setPlayerPhoto] = useState('');
    const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);

    const [players, setPlayers] = useState<Player[]>([]);

    const fetchPlayers = async () => {
        try {
            const data = await api.getPlayers();
            setPlayers(data || []);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchPlayers();
    }, []);

    const handleCreateOrUpdatePlayer = async () => {
        if (!playerName) {
            Alert.alert("Error", "Player name is required");
            return;
        }

        try {
            if (editingPlayerId) {
                await api.updatePlayer(editingPlayerId, { name: playerName, photo_url: playerPhoto });
                Alert.alert("Success", "Player updated!");
                setEditingPlayerId(null);
            } else {
                await api.createPlayer({ name: playerName, photo_url: playerPhoto });
                Alert.alert("Success", "Player created!");
            }
            setPlayerName('');
            setPlayerPhoto('');
            fetchPlayers();
        } catch (e) {
            Alert.alert("Error", `Failed to ${editingPlayerId ? 'update' : 'create'} player`);
        }
    };

    const deletePlayer = async (id: string) => {
        try {
            await api.deletePlayer(id);
            Alert.alert("Success", "Player deleted");
            fetchPlayers();
        } catch (e) {
            Alert.alert("Error", "Failed to delete player");
        }
    };

    const startEditing = (player: Player) => {
        setPlayerName(player.name);
        setPlayerPhoto(player.photo_url || '');
        setEditingPlayerId(player.id!);
        // Optionally scroll to top
    };

    const cancelEdit = () => {
        setPlayerName('');
        setPlayerPhoto('');
        setEditingPlayerId(null);
    };

    const createTournament = async () => {
        try {
            await api.createTournament({
                name: tournamentName,
                match_points: parseInt(matchPoints) || 21,
                logo_url: tournamentLogo,
                start_date: new Date().toISOString(),
                end_date: new Date().toISOString(),
            });
            Alert.alert("Success", "Tournament created!");
            setTournamentName('');
            setMatchPoints('21');
            setTournamentLogo('');
        } catch (e) {
            Alert.alert("Error", "Failed to create tournament");
        }
    };

    const renderRightActions = (id: string, progress: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>) => {
        const trans = dragX.interpolate({
            inputRange: [-100, 0],
            outputRange: [1, 0],
            extrapolate: 'clamp',
        });
        return (
            <Pressable style={styles.deleteAction} onPress={() => deletePlayer(id)}>
                <FontAwesome name="trash" size={24} color="#fff" />
                <Text style={styles.actionText}>Delete</Text>
            </Pressable>
        );
    };

    const renderLeftActions = (player: Player, progress: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>) => {
        const trans = dragX.interpolate({
            inputRange: [0, 100],
            outputRange: [0, 1],
            extrapolate: 'clamp',
        });
        return (
            <Pressable style={styles.editAction} onPress={() => startEditing(player)}>
                <FontAwesome name="pencil" size={24} color="#fff" />
                <Text style={styles.actionText}>Edit</Text>
            </Pressable>
        );
    };

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <ScrollView style={styles.container} contentContainerStyle={styles.content}>
                <Text style={styles.header}>Admin Panel</Text>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{editingPlayerId ? 'Edit Player' : 'Create Player'}</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Player Name"
                        placeholderTextColor="#666"
                        value={playerName}
                        onChangeText={setPlayerName}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Photo URL (Optional)"
                        placeholderTextColor="#666"
                        value={playerPhoto}
                        onChangeText={setPlayerPhoto}
                    />
                    <View style={styles.buttonRow}>
                        <Pressable style={[styles.button, styles.primaryBtn]} onPress={handleCreateOrUpdatePlayer}>
                            <Text style={styles.buttonText}>{editingPlayerId ? 'Update Player' : 'Create Player'}</Text>
                        </Pressable>
                        {editingPlayerId && (
                            <Pressable style={[styles.button, styles.cancelBtn]} onPress={cancelEdit}>
                                <Text style={styles.buttonText}>Cancel</Text>
                            </Pressable>
                        )}
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Create Tournament</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Tournament Name"
                        placeholderTextColor="#666"
                        value={tournamentName}
                        onChangeText={setTournamentName}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Logo URL (Optional)"
                        placeholderTextColor="#666"
                        value={tournamentLogo}
                        onChangeText={setTournamentLogo}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Match Points (e.g. 21)"
                        placeholderTextColor="#666"
                        value={matchPoints}
                        onChangeText={setMatchPoints}
                        keyboardType="numeric"
                    />
                    <Pressable style={styles.button} onPress={createTournament}>
                        <Text style={styles.buttonText}>Create Tournament</Text>
                    </Pressable>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Manage Players</Text>
                    <Text style={styles.hintSwipe}>Swipe Left to Delete, Right to Edit</Text>
                    {players.length === 0 ? <Text style={styles.hint}>No players yet.</Text> : null}
                    {players.map(p => (
                        <Swipeable
                            key={p.id}
                            renderRightActions={(progress, dragX) => renderRightActions(p.id!, progress, dragX)}
                            renderLeftActions={(progress, dragX) => renderLeftActions(p, progress, dragX)}
                        >
                            <View style={styles.playerRow}>
                                {p.photo_url ? (
                                    <Image source={{ uri: p.photo_url }} style={styles.playerAvatar} />
                                ) : (
                                    <View style={styles.playerAvatarPlaceholder}>
                                        <FontAwesome name="user" size={20} color="#666" />
                                    </View>
                                )}
                                <Text style={styles.playerName}>{p.name}</Text>
                            </View>
                        </Swipeable>
                    ))}
                </View>
            </ScrollView>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
    content: {
        padding: 20,
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.dark.text,
        marginBottom: 20,
    },
    section: {
        marginBottom: 30,
        backgroundColor: Colors.dark.surface,
        padding: 15,
        borderRadius: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.dark.text,
        marginBottom: 15,
    },
    input: {
        backgroundColor: Colors.dark.background,
        color: Colors.dark.text,
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#333',
    },
    button: {
        backgroundColor: Colors.dark.primary,
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
    },
    buttonText: {
        color: '#000',
        fontWeight: 'bold',
    },
    hint: {
        color: '#666',
        fontSize: 12,
        marginBottom: 10,
    },
    playerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 15,
        backgroundColor: Colors.dark.surface,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    playerName: {
        color: Colors.dark.text,
        fontSize: 16,
        marginLeft: 15,
    },
    playerAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    playerAvatarPlaceholder: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
    },
    deleteAction: {
        backgroundColor: Colors.dark.danger,
        justifyContent: 'center',
        alignItems: 'center',
        width: 80,
        height: '100%',
    },
    editAction: {
        backgroundColor: '#2196F3',
        justifyContent: 'center',
        alignItems: 'center',
        width: 80,
        height: '100%',
    },
    actionText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 12,
        marginTop: 4,
    },
    hintSwipe: {
        color: '#888',
        fontSize: 12,
        marginBottom: 10,
        fontStyle: 'italic',
    },
    buttonRow: {
        flexDirection: 'row',
        gap: 10,
    },
    primaryBtn: {
        flex: 1,
    },
    cancelBtn: {
        flex: 1,
        backgroundColor: '#666',
    },
});
