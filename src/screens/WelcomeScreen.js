import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { useEffect } from 'react';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

export default function WelcomeScreen({ navigation }) {

  const opacity = useSharedValue(0);

  useEffect(() => {

    opacity.value = withTiming(1, {
      duration: 2000,
    });

    const timer = setTimeout(() => {
      navigation.replace('Home');
    }, 5000);

    return () => clearTimeout(timer);

  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  return (
    <View style={styles.container}>

      <Animated.View style={animatedStyle}>

        <Text style={styles.title}>
          SnapTasks
        </Text>

        <Text style={styles.subtitle}>
          Organiza tus tareas, captura momentos
          y mantén todo bajo control fácilmente.
        </Text>

      </Animated.View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },

  title: {
    color: '#fff',
    fontSize: 42,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  subtitle: {
    color: '#aaa',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 28,
  },

});