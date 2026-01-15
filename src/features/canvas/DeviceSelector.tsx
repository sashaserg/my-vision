import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { devices, getDeviceById } from '@/config/devices';
import { useDocumentStore } from '@/store';

export function DeviceSelector() {
  const { canvasSize, setDevice } = useDocumentStore();

  const handleDeviceChange = (deviceId: string) => {
    const device = getDeviceById(deviceId);
    if (device) {
      setDevice(device);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <label className="text-sm font-medium text-muted-foreground">
        Device:
      </label>
      <Select value={canvasSize.deviceId} onValueChange={handleDeviceChange}>
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Select device" />
        </SelectTrigger>
        <SelectContent>
          {devices.map((device) => (
            <SelectItem key={device.id} value={device.id}>
              {device.name} ({device.width}×{device.height})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}