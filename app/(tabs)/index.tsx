import { StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Text, View } from '@/components/Themed';
import { useEffect, useState, useCallback } from 'react';
import { api, Match, Tournament } from '@/services/api';
import MatchCard from '@/components/MatchCard';
import { Colors } from '@/constants/Colors';
import Constants from 'expo-constants';

export default function LiveScreen() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // In a real app, I'd fetch teams to map IDs to Names
  // For now, I'll just use IDs or placeholder
  // A better approach is to fetch tournaments and then matches for active ones.
  // Or a "getLiveMatches" endpoint.
  // I'll assume we list all matches for now for demo purposes.
  // Since I don't have a "getAllMatches" endpoint, I'll fetch tournaments first, then matches.

  const fetchData = async () => {
    try {
      const tournaments = await api.getTournaments();
      // Flatten matches from all tournaments
      let allMatches: Match[] = [];
      for (const t of (tournaments || [])) {
        const m = await api.getMatchesByTournament(t.id);
        if (Array.isArray(m)) {
          allMatches = [...allMatches, ...m];
        }
      }
      // Sort: Live first, then Scheduled, then Finished
      allMatches.sort((a, b) => {
        if (a.status === 'Live' && b.status !== 'Live') return -1;
        if (a.status !== 'Live' && b.status === 'Live') return 1;
        return 0;
      });
      setMatches(allMatches);
    } catch (e) {
      console.error(e);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Live Matches</Text>
      </View>

      <FlatList
        data={matches}
        keyExtractor={(item) => item.id || Math.random().toString()}
        renderItem={({ item }) => <MatchCard match={item} teamA="Team A" teamB="Team B" />}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.primary} />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>No matches found. Create one in Admin.</Text>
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
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: Colors.dark.surface,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  list: {
    padding: 20,
  },
  emptyText: {
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
  }
});
