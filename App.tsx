import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  RefreshControl
} from "react-native";
import { initRemoteConfig } from "./config/firebaseConfig";

export default function App() {

  const [maintenance, setMaintenance] = useState(false);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [fontColor, setFontColor] = useState("#000000");
  const [refreshing, setRefreshing] = useState(false);

  const currentVersion = useRef<string | null>(null);

  const applyConfig = (config: any) => {
    setBgColor(config.backgroundColor);
    setMaintenance(config.maintenance);
    setFontColor(config.font_color);
  };

  const checkConfig = async () => {

    try {

      const config = await initRemoteConfig();

      const newVersion = config.version;

      console.log("Remote Config:", config);

      // first launch
      if (currentVersion.current === null) {
        currentVersion.current = newVersion;
        applyConfig(config);
        return;
      }

      // if new update available
      if (newVersion !== currentVersion.current) {

        Alert.alert(
          "Update Available",
          "New configuration available. Do you want to update?",
          [
            {
              text: "Cancel",
              style: "cancel"
            },
            {
              text: "Update",
              onPress: () => {
                currentVersion.current = newVersion;
                applyConfig(config);
              }
            }
          ]
        );
      }

    } catch (error) {
      console.log("Remote config error:", error);
    }

  };

  // Pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await checkConfig();
    setRefreshing(false);
  };

  useEffect(() => {

    checkConfig();

    const interval = setInterval(() => {
      checkConfig();
    }, 30000); // auto check every 30 seconds

    return () => clearInterval(interval);

  }, []);

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { backgroundColor: bgColor }
      ]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      }
    >
      {maintenance ? (
        <Text style={{ color: fontColor }}>
          🚧 App Under Maintenance
        </Text>
      ) : (
        <Text style={{ color: fontColor }}>
          App Running Normally
        </Text>
      )}

      <Text style={{ marginTop: 20, color: fontColor }}>
        Pull down to check updates
      </Text>
      <Text style={{ marginTop: 10, color: fontColor, position: "absolute", 
    bottom: 20,      
    right: 20,        
    padding: 10, }}>
        v. {currentVersion.current || "N/A"}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center"
  }
});