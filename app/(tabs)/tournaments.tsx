import { StyleSheet, FlatList, RefreshControl, Pressable } from 'react-native';
import { Link } from 'expo-router';
import { Text, View } from '@/components/Themed';
import { useEffect, useState, useCallback } from 'react';
import { api, Tournament } from '@/services/api';
import { Colors } from '@/constants/Colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function TournamentsScreen() {
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const fetchTournaments = async () => {
        try {
            const data = await api.getTournaments();
            setTournaments(data || []);
        } catch (e) {
            console.error(e);
        }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchTournaments();
        setRefreshing(false);
    }, []);

    useEffect(() => {
        fetchTournaments();
    }, []);

    return (
        <View style={styles.container}>

            <FlatList
                data={tournaments}
                keyExtractor={(item) => item.id || Math.random().toString()}
                renderItem={({ item }) => (
                    <Link href={`/tournaments/${item.id}`} asChild>
                        <Pressable style={styles.card}>
                            <View>
                                <Text style={styles.name}>{item.name}</Text>
                                <Text style={styles.dates}>
                                    {new Date(item.start_date).toLocaleDateString()} - {new Date(item.end_date).toLocaleDateString()}
                                </Text>
                            </View>
                            <View style={[styles.badge,
                            item.status === 'Ongoing' ? styles.badgeOngoing :
                                item.status === 'Completed' ? styles.badgeCompleted : styles.badgePlanned
                            ]}>
                                <Text style={styles.badgeText}>{item.status}</Text>
                            </View>
                        </Pressable>
                    </Link>
                )}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.primary} />
                }
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No tournaments yet.</Text>
                }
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
    card: {
        backgroundColor: Colors.dark.surface,
        padding: 20,
        borderRadius: 12,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#333',
    },
    name: {
        color: Colors.dark.text,
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    dates: {
        color: '#888',
        fontSize: 12,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    badgeOngoing: {
        backgroundColor: 'rgba(0, 230, 118, 0.2)',
    },
    badgeCompleted: {
        backgroundColor: 'rgba(41, 121, 255, 0.2)',
    },
    badgePlanned: {
        backgroundColor: 'rgba(155, 161, 166, 0.2)',
    },
    badgeText: {
        color: Colors.dark.text,
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    emptyText: {
        color: '#666',
        textAlign: 'center',
        marginTop: 50,
    }
});
