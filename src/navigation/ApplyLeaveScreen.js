import React, { useState, useEffect } from 'react';
import { View, Text, Button, StyleSheet, TextInput, Alert, ActivityIndicator, ImageBackground, ScrollView,TouchableOpacity  } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Calendar } from 'react-native-calendars';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';  // Add this import


const ApplyLeaveScreen = () => {
  const [leaveTypes, setLeaveTypes] = useState([]); // To store dynamic leave types fetched from API
  const [leaveType, setLeaveType] = useState(null); // ID of the selected leave type
  const [remarks, setRemarks] = useState(''); // Used for special leave reason
  const [loading, setLoading] = useState(false); // Loading state for API requests
  const [fetchingLeaveTypes, setFetchingLeaveTypes] = useState(true); // Loading state for fetching leave types
  const [selectedDates, setSelectedDates] = useState({});
  const [leaveLimits, setLeaveLimits] = useState({}); // To store remaining leave limits
  const navigation = useNavigation(); // Add this line to initialize navigation

  // Fetch leave types and remaining leaves from the backend
  useEffect(() => {
    const fetchLeaveTypes = async () => {
      const maxRetries = 3; // Set a limit for retries
      let retryCount = 0;

      const tryFetch = async () => {
        try {
          const token = await AsyncStorage.getItem('accessToken');
          if (!token) {
            Alert.alert('Error', 'You must be logged in.');
            return;
          }

          const response = await fetch('http://139.59.243.2:8000/api/attendance/pendingleave/', {
            headers: {
              'Authorization': 'Bearer ' + token,  // Add the token to the request header
            },
          });

          if (!response.ok) {
            throw new Error('Failed to fetch leave types');
          }

          console.log('Response status:', response.status);
          const data = await response.json();
          console.log('Fetched leave types datapd:', data);

          // Store the leave types and their corresponding limits
          const mappedLeaveTypes = data.map(item => ({
            id: item.id,
            label: item.leave_type,
            remaining: item.remaining, // Remaining leaves for each type
            used: item.used,           // Used leaves for each type
          }));

          setLeaveTypes(mappedLeaveTypes);
          setLeaveLimits(mappedLeaveTypes.reduce((acc, type) => {
            acc[type.id] = type.remaining; // Set remaining leave days as the limit
            return acc;
          }, {}));
          
          setLeaveType(mappedLeaveTypes[0]?.id); // Set default to the first leave type
          setFetchingLeaveTypes(false); // Finished fetching leave types
        } catch (error) {
          if (retryCount < maxRetries) {
            retryCount += 1;
            console.log(`Retrying request... (${retryCount}/${maxRetries})`);
            setTimeout(tryFetch, 1000); // Retry after 1 second
          } else {
            console.error('Error fetching leave types:', error);
            Alert.alert('Error', 'Failed to load leave types. Please try again.');
            setFetchingLeaveTypes(false);
          }
        }
      };

      tryFetch();
    };

    fetchLeaveTypes();
  }, []);

  // Handle date selection
  const handleDateSelect = (date) => {
    const count = Object.keys(selectedDates).length;

    if (leaveType !== 4) { // Special Leave has no restrictions
      if (selectedDates[date]) {
        const updatedDates = { ...selectedDates };
        delete updatedDates[date];
        setSelectedDates(updatedDates);
      } else {
        const availableLeaves = leaveLimits[leaveType]; // Get the limit for the selected leave type

        if (count < availableLeaves) {
          setSelectedDates({ ...selectedDates, [date]: { selected: true, marked: true } });
        } else {
          alert(`You can only select up to ${availableLeaves} days for this leave type.`);
        }
      }
    } else {
      const updatedDates = { ...selectedDates };
      if (updatedDates[date]) {
        delete updatedDates[date];
      } else {
        updatedDates[date] = { selected: true, marked: true };
      }
      setSelectedDates(updatedDates);
    }
  };

  // Submit leave
const handleApplyLeave = async () => {
  if (!Object.keys(selectedDates).length) {
    Alert.alert('Validation', 'Please select at least one date.');
    return;
  }

  // For special leave, check if remarks (reason) is provided
  if (leaveType === 4 && !remarks) {
    Alert.alert('Validation', 'Please provide a reason for Special Leave.');
    return;
  }

  const token = await AsyncStorage.getItem('accessToken');
  if (!token) {
    Alert.alert('Error', 'You must be logged in.');
    return;
  }

  const payload = {
    leave_type: leaveType,
    leave_dates: Object.keys(selectedDates),
    remarks: leaveType === 4 ? remarks : '',
  };

  const apiUrl = 'http://139.59.243.2:8000/api/attendance/applyleave/';

  try {
    setLoading(true);
    console.log('Sending request to API with payload:', payload);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    console.log('API Response:', response); // Log the response for debugging

    if (!response.ok) {
      const error = await response.json();
      alert(`Error: ${error.message}`);
    } else {
      const result = await response.json();
Alert.alert(
  'Success',
  'Leave application submitted successfully!',
  [
    {
      text: 'OK',
      onPress: () => {
        navigation.navigate('Home');  // Navigate to Home screen
      },
    },
  ],
  { cancelable: false }
);


      // Reset fields after submission
      setSelectedDates({});
      setRemarks('');
    }
  } catch (error) {
    alert('Failed to connect to the server. Please try again later.');
    console.error(error);
  } finally {
    setLoading(false);
  }
};


  return (
    <ImageBackground
      source={{
        uri: 'https://images.unsplash.com/photo-1600614550174-f85c0cbe6ee8?q=80&w=1972&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      }}
      style={styles.backgroundImage}
      imageStyle={styles.backgroundImageStyle}
    >
      <View style={styles.container}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View style={styles.card}>
            <Text style={styles.title}>Apply for Leave</Text>

            <Text style={styles.label}>Select Leave Type</Text>
            {fetchingLeaveTypes ? (
              <ActivityIndicator size="large" color="#0000ff" />
            ) : (
              <Picker
                selectedValue={leaveType}
                onValueChange={(itemValue) => {
                  setLeaveType(itemValue);
                  setSelectedDates({});
                  setRemarks('');
                }}
                style={styles.picker}
              >
                {leaveTypes.map((type) => (
                  <Picker.Item key={type.id} label={type.label} value={type.id} />
                ))}
              </Picker>
            )}

            <Text style={styles.label}>Select Date(s)</Text>
            <Calendar
  onDayPress={(day) => handleDateSelect(day.dateString)}
  markedDates={selectedDates}
  markingType="multi-dot"
  style={styles.calendarContainer}  // Apply the custom style
/>


            {leaveType === 4 && (
              <>
                <Text style={styles.label}>Reason for Special Leave</Text>
                <TextInput
                  style={styles.input}
                  value={remarks}
                  onChangeText={setRemarks}
                  placeholder="Enter reason for leave"
                  multiline
                />
              </>
            )}

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleApplyLeave}
              disabled={loading}
            >
  <Text style={styles.submitButtonText}>
    {loading ? 'Submitting...' : 'Submit Leave Application'}
  </Text>
</TouchableOpacity>

          </View>
        </ScrollView>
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
  container: { flex: 1, padding: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 70,
    borderRadius: 15,
    width: '100%',
    elevation: 5,
    marginBottom: 2,
    marginTop: 80,
     textTransform: 'uppercase',
  },
  title: { fontSize: 30, fontWeight: 'bold', marginBottom: 22, textAlign: 'center', textTransform: 'uppercase', },
  label: { fontSize: 22, marginBottom: 8, textTransform: 'uppercase', },
  picker: {
  height: 50,
  width: '100%',
  marginBottom: 20,
  borderColor: '#ccc',
  borderWidth: 1,
  paddingLeft: 10,
  color: 'black',  
  textTransform: 'uppercase',
},

  input: {
    height: 80,
    borderColor: '#ccc',
    borderWidth: 1,
    marginBottom: 20,
    paddingLeft: 10,
    textAlignVertical: 'top',
  },
  submitButton: {
  backgroundColor: '#4CAF50', // Green color for the button
  paddingVertical: 12,
  borderRadius: 5,
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: 20,
  marginBottom: 20,
   textTransform: 'uppercase',
},

submitButtonText: {
  color: '#fff', // Text color white
  fontSize: 16,
  fontWeight: 'bold',
   textTransform: 'uppercase',
},
calendarContainer: {
  borderRadius: 10,  // Rounded corners
  overflow: 'hidden',  // Content inside doesn't overflow the rounded corners
  borderWidth: 1,  // Optional: Add a border
  borderColor: '#ccc',  // Optional: Add a border color
  marginBottom: 20,  // Optional: Add spacing for styling
}


});

export default ApplyLeaveScreen;
