import {
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import Animated from 'react-native-reanimated';
import useFadeAnimation from '../animations/fadeAnimation';
import FloatingButton from '../components/FloatingButton';



export default function HomeScreen() {

  const animatedStyle = useFadeAnimation();
  const [tasks, setTasks] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [taskText, setTaskText] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);

  useEffect(() => {
    loadTasks();
  }, []);

  const addTask = async () => {

    if (taskText.trim() === '') return;

    const newTask = {
      id: Date.now().toString(),
      title: taskText,
      image: selectedImage,
    };

    const updatedTasks = [...tasks, newTask];
    setTasks(updatedTasks);
    await saveTasks(updatedTasks);

    setTaskText('');
    setSelectedImage(null);
    setModalVisible(false);
  };

  const pickImage = async () => {

    const permission =
      await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      alert('Se necesita permiso para usar la cámara');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      cameraType: ImagePicker.CameraType.back,
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const saveTasks = async (tasksToSave) => {
    try {
      await AsyncStorage.setItem(
        'tasks',
        JSON.stringify(tasksToSave)
      );
    } catch (error) {
      console.log(error);
    }
  };

  const loadTasks = async () => {

    try {

      const storedTasks =
        await AsyncStorage.getItem('tasks');

      if (storedTasks) {

        const parsedTasks =
          JSON.parse(storedTasks);

        setTasks(parsedTasks);
      }

    } catch (error) {
      console.log(error);
    }
  };

  const deleteTask = async (taskId) => {
    const filteredTasks =
      tasks.filter((task) => task.id !== taskId);
    setTasks(filteredTasks);
    await saveTasks(filteredTasks);
  };

  const openTaskDetail = (task) => {
    setSelectedTask(task);
    setDetailModalVisible(true);
  };

  const editTask = async () => {
    if (taskText.trim() === '') return;
    const updatedTasks = tasks.map((task) => {
      if (task.id === editingTaskId) {

        return {
          ...task,
          title: taskText,
          image: selectedImage,
        };
      }

      return task;
    });

    setTasks(updatedTasks);
    await saveTasks(updatedTasks);
    setModalVisible(false);
    setDetailModalVisible(false);
    setTaskText('');
    setSelectedImage(null);
    setEditingTaskId(null);
  };

  return (
    <View style={styles.container}>

      <Animated.View style={animatedStyle}>

        <Text style={styles.title}>
          SnapTasks
        </Text>

        <Text style={styles.subtitle}>
          Organiza tus tareas fácilmente
        </Text>

      </Animated.View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingTop: 30,
          paddingBottom: 120,
        }}

        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No hay tareas todavía
          </Text>
        }

        renderItem={({ item }) => (

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => openTaskDetail(item)}
          >
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardText}>
                  {item.title}
                </Text>

                <TouchableOpacity
                  onPress={() => deleteTask(item.id)}
                >
                  <Ionicons
                    name="trash"
                    size={24}
                    color="#FF4D4D"
                  />
                </TouchableOpacity>
              </View>

              {item.image && (
                <Image
                  source={{ uri: item.image }}
                  style={styles.taskImage}
                />
              )}
            </View>
          </TouchableOpacity>
        )}
      />

      <FloatingButton
        onPress={() => setModalVisible(true)}
      />

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setModalVisible(false);
          setTaskText('');
          setSelectedImage(null);
        }}
      >

        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Nueva tarea
            </Text>

            <TextInput
              placeholder="Escribe una tarea..."
              placeholderTextColor="#888"
              style={styles.input}
              value={taskText}
              onChangeText={setTaskText}
            />

            <TouchableOpacity
              style={styles.cameraButton}
              onPress={pickImage}
            >
              {selectedImage && (
                <Image
                  source={{ uri: selectedImage }}
                  style={styles.previewImage}
                />
              )}

              <Text style={styles.cameraButtonText}>
                Tomar Foto
              </Text>
            </TouchableOpacity>

            {selectedImage && (
              <TouchableOpacity
                style={styles.removeImageButton}
                onPress={() => setSelectedImage(null)}
              >
                <Text style={styles.removeImageText}>
                  Quitar foto
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.addButton}
              onPress={
                editingTaskId
                  ? editTask
                  : addTask
              }
            >
              <Text style={styles.addButtonText}>
                Guardar tarea
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={detailModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setDetailModalVisible(false);
        }}
      >

        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {selectedTask && (

              <>

                <Text style={styles.modalTitle}>
                  Detalle de tarea
                </Text>

                <Text style={styles.cardText}>
                  {selectedTask.title}
                </Text>

                {selectedTask.image && (
                  <Image
                    source={{ uri: selectedTask.image }}
                    style={styles.taskImage}
                  />
                )}

                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => {
                    setTaskText(selectedTask.title);
                    setSelectedImage(selectedTask.image);
                    setEditingTaskId(selectedTask.id);
                    setDetailModalVisible(false);
                    setModalVisible(true);
                  }}
                >

                  <Text style={styles.addButtonText}>
                    Editar tarea
                  </Text>

                </TouchableOpacity>

              </>

            )}
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingTop: 70,
    paddingHorizontal: 20,
  },

  title: {
    color: '#fff',
    fontSize: 34,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#aaa',
    fontSize: 16,
    marginTop: 10,
  },

  card: {
    backgroundColor: '#1E1E1E',
    padding: 20,
    borderRadius: 18,
    marginBottom: 15,
  },

  cardText: {
    color: '#fff',
    fontSize: 16,
  },

  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  modalContent: {
    backgroundColor: '#1E1E1E',
    borderRadius: 20,
    padding: 25,
  },

  modalTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  input: {
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    padding: 15,
    color: '#fff',
  },

  addButton: {
    marginTop: 20,
    backgroundColor: '#4F46E5',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },

  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  cameraButton: {
    marginTop: 15,
    backgroundColor: '#2A2A2A',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },

  cameraButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  removeImageButton: {
    marginTop: 10,
    alignItems: 'center',
  },

  removeImageText: {
    color: '#FF4D4D',
    fontWeight: 'bold',
  },

  taskImage: {
    width: '100%',
    height: 180,
    borderRadius: 15,
    marginTop: 15,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: 15,
    marginTop: 15,
  },

  emptyText: {
    color: '#777',
    textAlign: 'center',
    marginTop: 80,
    fontSize: 16,
  },
});