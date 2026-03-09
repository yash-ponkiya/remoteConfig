import { getApp } from '@react-native-firebase/app';
import remoteConfig from '@react-native-firebase/remote-config';

export const initRemoteConfig = async () => {

  const app = getApp();
  const rc = remoteConfig(app);

  await rc.setConfigSettings({
    minimumFetchIntervalMillis: 0, // dev mode
  });

  await rc.setDefaults({
    maintenance_mode: false,
    background_color: "#ffffff",
    font_color: "#000000",
    config_version: "1"
  });

  await rc.fetchAndActivate();

  return {
    maintenance: rc.getValue('maintenance_mode').asBoolean(),
    backgroundColor: rc.getValue('background_color').asString(),
    version: rc.getValue('config_version').asString(),
    font_color: rc.getValue('font_color').asString(),
  };
};