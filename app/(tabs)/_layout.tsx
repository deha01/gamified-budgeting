import { Tabs } from 'expo-router'
import { TabBar } from '../../components/TabBar'

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="spending" />
      <Tabs.Screen name="add" />
      <Tabs.Screen name="squad" />
      <Tabs.Screen name="profile" />
    </Tabs>
  )
}
