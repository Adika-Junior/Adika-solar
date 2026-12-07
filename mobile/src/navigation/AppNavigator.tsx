import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { DashboardScreen } from "../screens/DashboardScreen";
import { DevicesScreen } from "../screens/DevicesScreen";
import { AlertsScreen } from "../screens/AlertsScreen";
import { IntegrationsScreen } from "../screens/IntegrationsScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import type { AppTabParamList } from "./types";

const Tab = createBottomTabNavigator<AppTabParamList>();

// Admin/manager user-management is a web-only workflow for now — the mobile
// app targets field techs and clients monitoring their own systems.
export function AppNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Devices" component={DevicesScreen} />
      <Tab.Screen name="Alerts" component={AlertsScreen} />
      <Tab.Screen name="Integrations" component={IntegrationsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
