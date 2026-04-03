import { useParams } from "react-router";
import { LOCAL_VIDEO, useWebRTC } from "../../hooks/useWebRTC";
import s from "./Room.module.scss";

export const Room = () => {
  const { id: roomID } = useParams();
  const {clients, providerMEdiaRef} = useWebRTC(roomID!);

  console.log('rooms clients', clients);

  return (
    <div className={s.room}>
      <h2>Room</h2>
      <div className={s.videoContainer}>
        {clients.map((clientID) => (
          <div key={clientID} className={s.videoItem}>
            <video
              width="100%"
              height="100%"
              ref={(instance) => providerMEdiaRef(clientID, instance)}
              autoPlay
              playsInline
              muted={clientID === LOCAL_VIDEO}
            />
          </div>
        ))}
      </div>
    </div>
  );
};