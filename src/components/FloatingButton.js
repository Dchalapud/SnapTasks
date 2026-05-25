import { TouchableOpacity, StyleSheet, Text } from 'react-native';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

export default function FloatingButton({ onPress }) {

  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: scale.value,
        },
      ],
    };
  });

  const handlePressIn = () => {
    scale.value = withSpring(0.9);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <Animated.View style={[styles.container, animatedStyle]}>

      <TouchableOpacity
        style={styles.button}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Text style={styles.plus}>+</Text>
      </TouchableOpacity>

    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 30,
    right: 25,
  },

  button: {
    width: 65,
    height: 65,
    borderRadius: 100,
    backgroundColor: '#4F46E5',

    justifyContent: 'center',
    alignItems: 'center',

    elevation: 8,
  },

  plus: {
    color: '#fff',
    fontSize: 34,
    fontWeight: 'bold',
  },
});