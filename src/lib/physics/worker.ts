import { PhysicsSimulation, SimulationParams } from "./simulation";

let simulation: PhysicsSimulation | null = null;
let running = false;
let params: SimulationParams = { kAnchor: 0.5, kRepel: 0.3, kAttract: 0.4 };

interface InitMessage {
  type: "init";
  positions: Float32Array;
  labels: Uint8Array;
}

interface StartMessage {
  type: "start";
}

interface StopMessage {
  type: "stop";
}

interface ResetMessage {
  type: "reset";
}

interface ParamsMessage {
  type: "params";
  params: SimulationParams;
}

type WorkerMessage = InitMessage | StartMessage | StopMessage | ResetMessage | ParamsMessage;

self.onmessage = (e: MessageEvent<WorkerMessage>) => {
  const msg = e.data;

  switch (msg.type) {
    case "init":
      simulation = new PhysicsSimulation(
        msg.positions,
        new Float32Array(msg.positions),
        msg.labels
      );
      break;

    case "start":
      running = true;
      runLoop();
      break;

    case "stop":
      running = false;
      break;

    case "reset":
      if (simulation) {
        simulation.reset();
        self.postMessage({
          type: "positions",
          positions: simulation.getPositions(),
        });
      }
      break;

    case "params":
      params = msg.params;
      break;
  }
};

function runLoop(): void {
  if (!running || !simulation) return;

  simulation.step(params);

  self.postMessage({
    type: "positions",
    positions: simulation.getPositions(),
  });

  setTimeout(runLoop, 16);
}

export {};
