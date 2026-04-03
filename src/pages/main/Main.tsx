import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { v4 } from "uuid";
import socket from "../../socket";
import { ACTIONS } from "../../socket/action";
import s from "./Main.module.scss";


export const Main = () => {
    const navigate = useNavigate();
    const [rooms, setRooms] = useState([]);
    const rootNode = useRef(null);


    useEffect(() => {
        socket.on(ACTIONS.SHARE_ROOMS, ({ rooms = [] } = {}) => {
          if(rootNode.current) {
            setRooms(rooms);
          }
        })
    }, [])


    const joinRoomHandler = (roomID: string) => {
        navigate(`/room/${roomID}`);
    }

    const createNewRoomHandler = () => {
        navigate(`/room/${v4()}`);
    }

    console.log(rooms);
  return (
    <div ref={rootNode} className={s.main}>
      <h1>Available rooms</h1>
        <ul className={s.roomsList}>
          {rooms.map((roomID, index) => (
            <li key={roomID}  className={s.roomItem}>
              <p>Room {index + 1}</p>
              <button className={s.roomButton} onClick={() => joinRoomHandler(roomID)}>Join</button>
            </li>
          ))}
        </ul>
      <button className={s.roomButton} onClick={createNewRoomHandler}>Create new room</button>
    </div>
  );
};