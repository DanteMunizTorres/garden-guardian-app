export type RootStackParamList = {
  Welcome: undefined;
  BLEScan: undefined;
  WiFiConfig: { deviceId: string; deviceName: string };
  ZonesList: undefined;
  ZoneDetail: { zoneId: string };
  ZoneForm: { zoneId?: string }; // Optional id for edit mode
  AutomationList: { zoneId: string };
  AutomationForm: { zoneId: string; automationIndex?: number }; // Index for editing
};

