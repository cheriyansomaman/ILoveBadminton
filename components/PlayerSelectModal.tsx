import { View, Text, Modal, StyleSheet, FlatList, Pressable, Platform } from 'react-native';
import { Player } from '@/services/api';
import { Colors } from '@/constants/Colors';
import { useState } from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';

interface PlayerSelectModalProps {
    visible: boolean;
    players: Player[];
    onClose: () => void;
    onSelect: (selectedPlayers: Player[]) => void;
    title: string;
}

export default function PlayerSelectModal({ visible, players, onClose, onSelect, title }: PlayerSelectModalProps) {
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    const toggleSelection = (id: string) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            if (newSet.size >= 2) {
                // Limit to 2 for doubles
                // Optionally alert user or just ignore
                return;
            }
            newSet.add(id);
        }
        setSelectedIds(newSet);
    };

    const handleConfirm = () => {
        const selected = players.filter(p => selectedIds.has(p.id!));
        onSelect(selected);
        setSelectedIds(new Set()); // Reset for next time? Or keep? Reset is safer.
        onClose();
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.overlay}>
                <View style={styles.modalContent}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{title}</Text>
                        <Pressable onPress={onClose}>
                            <FontAwesome name="close" size={24} color={Colors.dark.text} />
                        </Pressable>
                    </View>

                    <Text style={styles.subtitle}>Select up to 2 players</Text>

                    <FlatList
                        data={players}
                        keyExtractor={item => item.id!}
                        style={styles.list}
                        renderItem={({ item }) => {
                            const isSelected = selectedIds.has(item.id!);
                            return (
                                <Pressable
                                    style={[styles.item, isSelected && styles.itemSelected]}
                                    onPress={() => toggleSelection(item.id!)}
                                >
                                    <Text style={[styles.itemText, isSelected && styles.itemTextSelected]}>
                                        {item.name}
                                    </Text>
                                    {isSelected && <FontAwesome name="check" size={16} color={Colors.dark.background} />}
                                </Pressable>
                            );
                        }}
                    />

                    <Pressable style={styles.confirmButton} onPress={handleConfirm}>
                        <Text style={styles.confirmText}>Confirm Selection</Text>
                    </Pressable>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: Colors.dark.surface,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        height: '70%',
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.dark.text,
    },
    subtitle: {
        color: '#888',
        marginBottom: 20,
    },
    list: {
        flex: 1,
    },
    item: {
        padding: 15,
        borderRadius: 8,
        backgroundColor: Colors.dark.background,
        marginBottom: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#333',
    },
    itemSelected: {
        backgroundColor: Colors.dark.primary,
        borderColor: Colors.dark.primary,
    },
    itemText: {
        color: Colors.dark.text,
        fontSize: 16,
    },
    itemTextSelected: {
        color: '#000',
        fontWeight: 'bold',
    },
    confirmButton: {
        backgroundColor: Colors.dark.secondary,
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10,
    },
    confirmText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    }
});
