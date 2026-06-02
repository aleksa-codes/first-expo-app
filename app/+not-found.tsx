import { Link, Stack } from 'expo-router';
import { Typography } from 'heroui-native';
import { View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View className="flex-1 items-center justify-center gap-4 bg-background p-6">
        <Typography.Heading type="h3" className="text-center">
          Screen not found
        </Typography.Heading>

        <Link href="/">
          <Typography className="text-link">Go to todos</Typography>
        </Link>
      </View>
    </>
  );
}
