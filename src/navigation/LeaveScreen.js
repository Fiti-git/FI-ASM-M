import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ImageBackground, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LeaveScreen = () => {
  const navigation = useNavigation();
  const [leaveHistoryData, setleaveHistoryData] = useState([]);
  const [remaingleave, setremaingleave] = useState([]);

  // Reusable function to fetch data
  const fetchData = async (url, setData) => {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      if (!token) {
        Alert.alert('Error', 'You must be logged in.');
        return;
      }
      const response = await fetch(url, {
        headers: {
          'Authorization': 'Bearer ' + token,
        },
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      setData(data);
    } catch (error) {
      console.error('Error fetching data:', error);
      Alert.alert('Error', 'Failed to load data. Please try again.');
    }
  };

  useEffect(() => {
    // Fetch data for both sections using fetchData function
    fetchData('http://139.59.243.2:8000/api/attendance/myleaverequests/', setleaveHistoryData);
    fetchData('http://139.59.243.2:8000/api/attendance/pendingleave/', setremaingleave);
  }, []);
  
  console.log('Remaining Leave Data:', remaingleave);

  const renderLeaveItem = ({ item }) => (
    <View style={styles.row}>
      <Text style={styles.cell}>{item.leave_type}</Text>
      <Text style={styles.cell}>{item.remaining}</Text>
      <Text style={styles.cell}>{item.used}</Text>
    </View>
  );

  const renderHistoryItem = ({ item }) => (
    <View style={styles.historyRow}>
      <Text>{item.add_date || 'No Date'}</Text>
      <Text>{item.leave_type_name || 'No Leave Type'}</Text>
      <Text>{item.status || 'No Status'}</Text>
    </View>
  );

  return (
    <ImageBackground
      source={{
        uri: 'https://images.unsplash.com/photo-1600614550174-f85c0cbe6ee8?q=80&w=1972&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      }}
      style={styles.backgroundImage}
      imageStyle={styles.backgroundImageStyle}
    >
      <View style={styles.container}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>LEAVE</Text>
          <View style={styles.underline} />
        </View>

        {/* Available Leaves Card */}
        <View style={[styles.card, styles.scrollableCard]}>
          <Text style={styles.cardTitle}>Available Leaves</Text>
          <View style={[styles.row, styles.headerRow]}>
            <Text style={[styles.cell, styles.headerCell]}>Leave Type</Text>
            <Text style={[styles.cell, styles.headerCell]}>Remaining</Text>
            <Text style={[styles.cell, styles.headerCell]}>Used</Text>
          </View>

          {remaingleave.length > 0 ? (
            <FlatList
              data={remaingleave}
              keyExtractor={item => item.leave_code}
              renderItem={renderLeaveItem}
              style={styles.flatList}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <Text>No available leave data</Text>
          )}
        </View>

        {/* Leave History Card */}
        <View style={[styles.card, styles.scrollableCard]}>
          <Text style={styles.cardTitle}>Leave History</Text>

          {/* Title for the history table */}
          <View style={[styles.row, styles.headerRow]}>
            <Text style={[styles.cell, styles.headerCell]}>Date</Text>
            <Text style={[styles.cell, styles.headerCell]}>Leave Type</Text>
            <Text style={[styles.cell, styles.headerCell]}>Status</Text>
          </View>

          {leaveHistoryData.length > 0 ? (
            <FlatList
              data={leaveHistoryData}
              keyExtractor={item => item.leave_refno.toString()}
              renderItem={renderHistoryItem}
              style={styles.flatList}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <Text>No leave history data</Text>
          )}
        </View>

        {/* Apply Leave Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('ApplyLeave')}
        >
          <Text style={styles.buttonText}>Apply Leave</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    resizeMode: 'cover',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundImageStyle: {
    opacity: 0.9,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: 20,
    width: '100%',
  },
  titleContainer: {
    alignItems: 'flex-start',
    width: '100%',
    marginBottom: 20,
    marginTop: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  underline: {
    width: '50%',
    height: 2,
    backgroundColor: '#3498db',
    marginTop: 5,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    padding: 20,
    borderRadius: 10,
    width: '90%',
    elevation: 5,
    marginBottom: 8,
    marginTop: 40,
  },
  scrollableCard: {
    maxHeight: 300, // Fixed height for the scrollable card
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: '#ccc',
     textTransform: 'uppercase',
  },
  headerRow: {
    backgroundColor: '#f0f0f0',
     textTransform: 'uppercase',
  },
  cell: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
  headerCell: {
    fontWeight: 'bold',
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#ddd',
    color: '#333',
  },
  flatList: {
    width: '100%',
  },
  button: {
    backgroundColor: '#3498db',
    borderRadius: 10,
    paddingVertical: 15,
    paddingHorizontal: 30,
    justifyContent: 'center',
    alignItems: 'center',
    width: '90%',
    marginTop: 30,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
     textTransform: 'uppercase',
  },
});

export default LeaveScreen;
