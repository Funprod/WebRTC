import freeice from "freeice";
import { useCallback, useEffect, useRef } from "react";
import socket from "../socket";
import { ACTIONS } from "../socket/action";
import { useStateWithCb } from "./useStateWithCb";

export const LOCAL_VIDEO = "LOCAL_VIDEO";


export const useWebRTC = (roomID: string) => {

  const [clients, updateClients] = useStateWithCb<string[]>([]);


  const peerConnections = useRef<Record<string, RTCPeerConnection>>({})
  const localMediaStream = useRef<MediaStream | null>(null);
  const peerMediaElements = useRef<Record<string, HTMLVideoElement | null>>({ [LOCAL_VIDEO]: null });

  const addNewClient = useCallback((newClient: string, cb?: (state: string[]) => void) => {
    updateClients(list => {
      if (!list.includes(newClient)) {
        return [...list, newClient]
      }

      return list;
    }, cb);
  }, [updateClients]);



  useEffect(() => {
    async function handleNewPeer({peerID, createOffer}: {peerID: string, createOffer: boolean}) {
      console.log("New peer connected", peerID, createOffer);
      if (peerID in peerConnections.current) {
          return console.warn(`Already connected to peer ${peerID}`);
      }

      peerConnections.current[peerID] = new RTCPeerConnection({
        iceServers: freeice()
      })

      peerConnections.current[peerID].onicecandidate = event => {
        if (event.candidate) {
          socket.emit(ACTIONS.RELAY_ICE, {
            peerID,
            iceCandidate: event.candidate,
          })
        }
      }

      let tracksNumber = 0;

      peerConnections.current[peerID].ontrack = ({streams: [remoteStream]}) => {
        tracksNumber++

        if (tracksNumber === 2) {
          tracksNumber = 0;
          addNewClient(peerID, () => {
            peerMediaElements.current[peerID]!.srcObject = remoteStream;
          })
        }
      }

      localMediaStream.current?.getTracks().forEach(track => {
        peerConnections.current[peerID].addTrack(track, localMediaStream.current!);
      });

      if (createOffer) {
        const offer = await peerConnections.current[peerID].createOffer();
        await peerConnections.current[peerID].setLocalDescription(offer);
        socket.emit(ACTIONS.RELAY_SDP, {
          peerID,
          sessionDescription: offer,
        })
      }

    }


    socket.on(ACTIONS.ADD_PEER, handleNewPeer)
  }, [])


  useEffect(() => {

    async function setRemoteMedia({peerID, sessionDescription: remoteDescription}: {peerID: string, sessionDescription: RTCSessionDescriptionInit}) {
      await peerConnections.current[peerID].setRemoteDescription(
        new RTCSessionDescription(remoteDescription)
      )

      if (remoteDescription.type === "offer") {
        const answer = await peerConnections.current[peerID].createAnswer()

        await peerConnections.current[peerID].setLocalDescription(answer);


        socket.emit(ACTIONS.RELAY_SDP, {
          peerID,
          sessionDescription: answer,
        })
      }

    }

    socket.on(ACTIONS.SESSION_DESCRIPTION, setRemoteMedia)

    return () => {
      socket.off(ACTIONS.SESSION_DESCRIPTION);
    }
  }, [])

  useEffect(() => {
    socket.on(ACTIONS.ICE_CANDIDATE, ({peerID, iceCandidate}: {peerID: string, iceCandidate: RTCIceCandidateInit}) => {
      peerConnections.current[peerID]?.addIceCandidate(new RTCIceCandidate(iceCandidate))
    })
  }, [])

  useEffect(() => {

    function handleRemovePeer({peerID}: {peerID: string}) {
      if (peerConnections.current[peerID]) {
        peerConnections.current[peerID].close();
      }
      delete peerConnections.current[peerID]
      delete peerMediaElements.current[peerID]

      updateClients(list => list.filter(client => client !== peerID));
    }

    socket.on(ACTIONS.REMOVE_PEER, handleRemovePeer)
    
    return () => {
      socket.off(ACTIONS.REMOVE_PEER);
    }
  }, [])

  useEffect(() => {
    async function startCapture() {
      localMediaStream.current = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
        }
      })

      addNewClient(LOCAL_VIDEO, () => {
        const localVideoElement = peerMediaElements.current[LOCAL_VIDEO];

        if (localVideoElement) {
          localVideoElement.volume = 0;
          localVideoElement.srcObject = localMediaStream.current;
        }
      })
    }


    startCapture()
    .then(() => socket.emit(ACTIONS.JOIN, {room: roomID }))
    .catch((e) => console.log("Error getting user media", e));


    return () => {
      localMediaStream.current?.getTracks().forEach(track => track.stop());

      socket.emit(ACTIONS.LEAVE);
    }

  }, [roomID, addNewClient]);


  const providerMEdiaRef = useCallback((id: string, node: HTMLVideoElement | null) => {
    peerMediaElements.current[id] = node;
  }, []);


  return { clients, providerMEdiaRef} as const;

}