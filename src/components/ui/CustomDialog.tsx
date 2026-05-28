import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, Pressable } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming, 
  runOnJS 
} from 'react-native-reanimated';
import { useDialogStore } from '../../store/dialogStore';
import { CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react-native';

export function CustomDialog() {
  const { isVisible, title, message, type, buttons, hideDialog } = useDialogStore();
  
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  const [isMounted, setIsMounted] = React.useState(false);

  useEffect(() => {
    if (isVisible) {
      setIsMounted(true);
      scale.value = withSpring(1, { damping: 15, stiffness: 200 });
      opacity.value = withTiming(1, { duration: 200 });
    } else if (isMounted) {
      scale.value = withTiming(0.8, { duration: 150 });
      opacity.value = withTiming(0, { duration: 150 }, (finished) => {
        if (finished) {
          runOnJS(setIsMounted)(false);
        }
      });
    }
  }, [isVisible]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (!isMounted) return null;

  const handlePress = (onPress?: () => void) => {
    hideDialog();
    if (onPress) {
      setTimeout(() => {
        onPress();
      }, 150);
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={40} className="text-emerald-500" />;
      case 'error':
        return <AlertCircle size={40} className="text-rose-500" />;
      case 'warning':
        return <AlertTriangle size={40} className="text-amber-500" />;
      case 'info':
      default:
        return <Info size={40} className="text-sky-500" />;
    }
  };

  const getIconBg = () => {
    switch (type) {
      case 'success': return 'bg-emerald-50 dark:bg-emerald-500/10';
      case 'error': return 'bg-rose-50 dark:bg-rose-500/10';
      case 'warning': return 'bg-amber-50 dark:bg-amber-500/10';
      case 'info':
      default: return 'bg-sky-50 dark:bg-sky-500/10';
    }
  };

  return (
    <Modal
      transparent
      visible={isMounted}
      animationType="none"
      onRequestClose={hideDialog}
    >
      <View className="flex-1 justify-center items-center px-4">
        {/* Backdrop */}
        <Animated.View style={[backdropStyle]} className="absolute inset-0">
          <Pressable 
            className="flex-1 bg-black/40 dark:bg-black/60"
            onPress={hideDialog}
          />
        </Animated.View>

        {/* Dialog Content */}
        <Animated.View 
          style={[animatedStyle]} 
          className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-3xl overflow-hidden shadow-2xl elevation-xl"
        >
          <View className="p-6 items-center">
            {/* Icon */}
            <View className={`w-16 h-16 rounded-full items-center justify-center mb-4 ${getIconBg()}`}>
              {getIcon()}
            </View>

            {/* Title & Message */}
            <Text className="text-xl font-bold text-slate-800 dark:text-slate-100 text-center mb-2">
              {title}
            </Text>
            <Text className="text-sm text-slate-500 dark:text-slate-400 text-center mb-6">
              {message}
            </Text>

            {/* Buttons */}
            <View className={`w-full ${buttons.length > 2 ? 'flex-col space-y-2' : 'flex-row space-x-3 justify-center'}`}>
              {buttons.map((btn, index) => {
                const isCancel = btn.style === 'cancel';
                const isDestructive = btn.style === 'destructive';
                
                let buttonStyle = 'bg-slate-100 dark:bg-slate-700';
                let textStyle = 'text-slate-700 dark:text-slate-300';

                if (isDestructive) {
                  buttonStyle = 'bg-rose-500';
                  textStyle = 'text-white';
                } else if (!isCancel) {
                  // Default primary button matches the dialog type
                  switch (type) {
                    case 'success': buttonStyle = 'bg-emerald-500'; break;
                    case 'error': buttonStyle = 'bg-rose-500'; break;
                    case 'warning': buttonStyle = 'bg-amber-500'; break;
                    default: buttonStyle = 'bg-sky-500'; break;
                  }
                  textStyle = 'text-white';
                }

                return (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handlePress(btn.onPress)}
                    className={`flex-1 py-3.5 px-4 rounded-xl items-center justify-center ${buttonStyle}`}
                  >
                    <Text className={`font-bold ${textStyle}`}>
                      {btn.text}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
