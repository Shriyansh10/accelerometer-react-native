import React from "react";
import {Accelerometer} from 'expo-sensors'

export const useAccelerometer = () => {
    const [available, setAvailable] = React.useState(false);
    const [x, setX] = React.useState(0);
    const [y, setY] = React.useState(0);
    const [z, setZ] = React.useState(0);

    React.useEffect(() => {
        let subscription : {remove: () => void} | undefined;
        (async() => {
            const isAvailable = await Accelerometer.isAvailableAsync();
            setAvailable(isAvailable);
            if(!isAvailable) return;

            Accelerometer.setUpdateInterval(16)
            subscription = Accelerometer.addListener(({ x, y, z }) => {
                setX(x);
                setY(y);
                setZ(z);
            });
        })();

        return () => {
            subscription?.remove();
        }
    }, []);

    return { available, x, y, z };
}