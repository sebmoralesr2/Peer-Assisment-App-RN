import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function ExpandableGroupCard({
  title,
  subtitle,
  peers,
}: {
  title: string;
  subtitle: string;
  peers: Record<string, any>[];
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.container}>
      <TouchableOpacity activeOpacity={0.9} onPress={() => setExpanded(!expanded)}>
        <View style={styles.headerRow}>
          <View style={styles.headerTextBlock}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>

          <Icon
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={26}
            color="#517A46"
          />
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.content}>
          {peers.length === 0 ? (
            <Text style={styles.emptyText}>No tienes compañeros en este grupo</Text>
          ) : (
            peers.map((peer, index) => (
              <View key={`${peer.StudentEmail}-${index}`} style={styles.peerCard}>
                <View style={styles.avatar}>
                <Icon name="account" size={20} color="#517A46" />
                </View>

                <View style={styles.peerInfo}>
                  <Text style={styles.peerName}>
                    {peer.StudentName?.toString() ?? 'Sin nombre'}
                  </Text>
                  <Text style={styles.peerEmail}>
                    {peer.StudentEmail?.toString() ?? 'Sin correo'}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#BFE0B4',
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headerTextBlock: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    color: '#517A46',
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    color: '#536D83',
    fontSize: 16,
    marginTop: 10,
  },
  content: {
    marginTop: 14,
  },
  emptyText: {
    color: '#00000088',
    fontSize: 14,
  },
  peerCard: {
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E8F3E3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  peerInfo: {
    flex: 1,
  },
  peerName: {
    fontWeight: '600',
    fontSize: 15,
    color: '#000000DD',
  },
  peerEmail: {
    fontSize: 13,
    color: '#00000088',
    marginTop: 2,
  },
});