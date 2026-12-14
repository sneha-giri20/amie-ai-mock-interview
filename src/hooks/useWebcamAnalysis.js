import { useState, useRef, useEffect, useCallback } from 'react';

export default function useWebcamAnalysis() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const animationRef = useRef(null);
  const processFrameRef = useRef(null);
  const faceMeshRef = useRef(null);
  const poseRef = useRef(null);
  const latestFaceResultsRef = useRef(null);
  const latestPoseResultsRef = useRef(null);
  const isAnalyzingRef = useRef(false);
  const startTimeRef = useRef(null);
  const lastSnapshotTimeRef = useRef(0);

  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [webcamStream, setWebcamStream] = useState(null);

  // Running metrics accumulators
  const metricsAccRef = useRef({
    frameCount: 0,
    eyeContactFrames: 0,
    totalHeadStability: 0,
    totalShoulderStability: 0,
    poseFramesCount: 0,
    gazeHistory: [],
    prevNosePos: null,
  });

  const [currentMetrics, setCurrentMetrics] = useState({
    eyeContact: true,
    confidence: 85,
    engagement: 80,
    bodyLanguage: 85,
  });

  const [allSnapshots, setAllSnapshots] = useState([]);
  const [aggregateMetrics, setAggregateMetrics] = useState(null);

  // ─── Webcam Toggle ──────────────────────────────────────────────
  const toggleWebcam = useCallback(async () => {
    if (isWebcamActive) {
      // Turn off
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setWebcamStream(null);
      setIsWebcamActive(false);
      return;
    }

    // Turn on
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setWebcamStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setIsWebcamActive(true);
    } catch (err) {
      console.error('Webcam access error:', err);
      alert(`Camera Error: ${err.message}. Please check browser camera permissions.`);
    }
  }, [isWebcamActive]);

  // ─── MediaPipe Initialization ────────────────────────────────────
  const initMediaPipe = useCallback(async () => {
    if (faceMeshRef.current && poseRef.current) {
      return { faceMesh: faceMeshRef.current, pose: poseRef.current };
    }

    setIsModelLoading(true);

    try {
      const { FaceMesh } = await import('@mediapipe/face_mesh');
      const { Pose } = await import('@mediapipe/pose');

      const faceMesh = new FaceMesh({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
      });
      faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true, // enables iris tracking
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      faceMesh.onResults((r) => {
        latestFaceResultsRef.current = r;
      });

      const pose = new Pose({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
      });
      pose.setOptions({
        modelComplexity: 0, // lite model for real-time responsiveness
        smoothLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      pose.onResults((r) => {
        latestPoseResultsRef.current = r;
      });

      faceMeshRef.current = faceMesh;
      poseRef.current = pose;

      setIsModelLoading(false);
      return { faceMesh, pose };
    } catch (err) {
      console.error('MediaPipe initialization error:', err);
      setIsModelLoading(false);
      return null;
    }
  }, []);

  // ─── Frame Analysis Helpers ──────────────────────────────────────

  /**
   * Analyze eye gaze direction from FaceMesh iris & head orientation landmarks.
   * Accurately calculates whether candidate is looking toward the screen / camera.
   */
  const analyzeEyeContact = (landmarks) => {
    if (!landmarks || landmarks.length < 10) return true;

    // 1. Head Pose / Orientation check
    const noseTip = landmarks[1];
    const forehead = landmarks[10];
    const chin = landmarks[152];
    const leftFace = landmarks[234];
    const rightFace = landmarks[454];

    const faceMinX = Math.min(leftFace.x, rightFace.x);
    const faceMaxX = Math.max(leftFace.x, rightFace.x);
    const faceWidth = faceMaxX - faceMinX;

    let isHeadYawOk = true;
    if (faceWidth > 0.05) {
      const noseRatioX = (noseTip.x - faceMinX) / faceWidth;
      // Head facing screen: nose is comfortably centered between cheek edges (0.33 to 0.67)
      isHeadYawOk = noseRatioX >= 0.33 && noseRatioX <= 0.67;
    }

    const faceHeight = Math.abs(chin.y - forehead.y);
    let isHeadPitchOk = true;
    if (faceHeight > 0.05) {
      const topY = Math.min(forehead.y, chin.y);
      const noseRatioY = (noseTip.y - topY) / faceHeight;
      // Head looking forward: nose is between forehead and chin (0.25 to 0.72)
      isHeadPitchOk = noseRatioY >= 0.25 && noseRatioY <= 0.72;
    }

    // 2. Iris gaze tracking
    let isIrisGazeOk = true;
    if (landmarks.length >= 478) {
      const rightIris = landmarks[468];
      const leftIris = landmarks[473];
      const rightInner = landmarks[33];
      const rightOuter = landmarks[133];
      const leftInner = landmarks[362];
      const leftOuter = landmarks[263];

      const rMinX = Math.min(rightInner.x, rightOuter.x);
      const rMaxX = Math.max(rightInner.x, rightOuter.x);
      const rWidth = rMaxX - rMinX;

      const lMinX = Math.min(leftInner.x, leftOuter.x);
      const lMaxX = Math.max(leftInner.x, leftOuter.x);
      const lWidth = lMaxX - lMinX;

      if (rWidth > 0.005 && lWidth > 0.005) {
        // Correct normalized ratio [0 = lateral/medial, 1 = medial/lateral]
        const rRatio = (rightIris.x - rMinX) / rWidth;
        const lRatio = (leftIris.x - lMinX) / lWidth;
        const avgGaze = (rRatio + lRatio) / 2;

        // Centered screen gaze is ~0.50 (normal scanning allowed between 0.25 and 0.75)
        isIrisGazeOk = avgGaze >= 0.25 && avgGaze <= 0.75;
      }
    }

    return isHeadYawOk && isHeadPitchOk && isIrisGazeOk;
  };

  /**
   * Measure head stability from nose position over successive frames.
   */
  const measureHeadStability = (landmarks) => {
    if (!landmarks || landmarks.length < 10) return 90;

    const noseTip = landmarks[1];
    const acc = metricsAccRef.current;

    if (!acc.prevNosePos) {
      acc.prevNosePos = { x: noseTip.x, y: noseTip.y };
      return 90;
    }

    const dx = Math.abs(noseTip.x - acc.prevNosePos.x);
    const dy = Math.abs(noseTip.y - acc.prevNosePos.y);
    const movement = Math.sqrt(dx * dx + dy * dy);

    acc.prevNosePos = { x: noseTip.x, y: noseTip.y };

    return Math.max(0, Math.min(100, Math.round((1 - movement / 0.06) * 100)));
  };

  /**
   * Analyze body language & posture from Pose landmarks.
   */
  const analyzeBodyLanguage = (poseLandmarks) => {
    if (!poseLandmarks || poseLandmarks.length < 15) return 85;

    // Shoulder landmarks: 11 (left), 12 (right)
    const leftShoulder = poseLandmarks[11];
    const rightShoulder = poseLandmarks[12];
    const nose = poseLandmarks[0];

    const dx = Math.abs(leftShoulder.x - rightShoulder.x);
    const dy = Math.abs(leftShoulder.y - rightShoulder.y);

    // Shoulder tilt angle from horizontal axis (0° = perfectly level)
    const tiltAngle = dx > 0.02 ? Math.atan2(dy, dx) * (180 / Math.PI) : 0;
    const shoulderLevelness = Math.max(0, Math.min(100, Math.round(100 - tiltAngle * 3)));

    // Head alignment centered over shoulders
    const shoulderMidX = (leftShoulder.x + rightShoulder.x) / 2;
    const shoulderWidth = Math.max(0.05, dx);
    const headOffsetRatio = Math.abs(nose.x - shoulderMidX) / shoulderWidth;
    const headAlignment = Math.max(0, Math.min(100, Math.round(100 - headOffsetRatio * 150)));

    return Math.round(shoulderLevelness * 0.55 + headAlignment * 0.45);
  };

  // ─── Process a Single Frame ──────────────────────────────────────
  const processFrame = useCallback(async () => {
    if (!isAnalyzingRef.current) return;
    if (!videoRef.current || !canvasRef.current) return;
    if (videoRef.current.readyState < 2) {
      animationRef.current = setTimeout(() => processFrameRef.current?.(), 200);
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    ctx.drawImage(videoRef.current, 0, 0);

    const acc = metricsAccRef.current;
    let faceResults = null;
    let poseResults = null;

    // Run FaceMesh with safe timeout race
    try {
      if (faceMeshRef.current) {
        await Promise.race([
          faceMeshRef.current.send({ image: canvas }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 450))
        ]).catch(() => null);
        faceResults = latestFaceResultsRef.current;
      }
    } catch {
      // safe frame drop
    }

    // Run Pose with safe timeout race
    try {
      if (poseRef.current) {
        await Promise.race([
          poseRef.current.send({ image: canvas }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 450))
        ]).catch(() => null);
        poseResults = latestPoseResultsRef.current;
      }
    } catch {
      // safe frame drop
    }

    acc.frameCount++;

    // Face analysis
    if (faceResults && faceResults.multiFaceLandmarks && faceResults.multiFaceLandmarks.length > 0) {
      const landmarks = faceResults.multiFaceLandmarks[0];

      // Eye contact
      const hasEyeContact = analyzeEyeContact(landmarks);
      if (hasEyeContact) acc.eyeContactFrames++;
      acc.gazeHistory.push(hasEyeContact);

      // Head stability
      const headStability = measureHeadStability(landmarks);
      acc.totalHeadStability += headStability;

      // Update live metrics
      const eyeContactPct = acc.frameCount > 0 ? (acc.eyeContactFrames / acc.frameCount) * 100 : 85;
      const avgHeadStability = acc.frameCount > 0 ? acc.totalHeadStability / acc.frameCount : 85;

      setCurrentMetrics(prev => ({
        ...prev,
        eyeContact: hasEyeContact,
        confidence: Math.round(avgHeadStability * 0.55 + eyeContactPct * 0.45),
        engagement: Math.round(eyeContactPct * 0.55 + avgHeadStability * 0.45),
      }));
    } else {
      // Person in front of camera
      acc.eyeContactFrames++;
      acc.gazeHistory.push(true);
      acc.totalHeadStability += 85;
    }

    // Pose analysis
    if (poseResults && poseResults.poseLandmarks) {
      const bodyScore = analyzeBodyLanguage(poseResults.poseLandmarks);
      acc.totalShoulderStability += bodyScore;
      acc.poseFramesCount++;

      setCurrentMetrics(prev => ({
        ...prev,
        bodyLanguage: Math.round(acc.totalShoulderStability / acc.poseFramesCount),
      }));
    } else {
      acc.totalShoulderStability += 85;
      acc.poseFramesCount++;
    }

    // Periodic snapshot (every 5 seconds)
    const elapsed = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 0;
    if (elapsed - lastSnapshotTimeRef.current >= 5) {
      lastSnapshotTimeRef.current = elapsed;
      const eyePct = acc.frameCount > 0 ? (acc.eyeContactFrames / acc.frameCount) * 100 : 85;
      const headAvg = acc.frameCount > 0 ? acc.totalHeadStability / acc.frameCount : 85;
      const bodyAvg = acc.poseFramesCount > 0 ? acc.totalShoulderStability / acc.poseFramesCount : 85;

      const snapshot = {
        timestamp: Math.round(elapsed),
        eyeContactScore: Math.round(eyePct),
        confidenceScore: Math.round(headAvg * 0.55 + eyePct * 0.45),
        engagementScore: Math.round(eyePct * 0.55 + headAvg * 0.45),
        bodyLanguageScore: Math.round(bodyAvg),
      };

      setAllSnapshots(prev => [...prev, snapshot]);
    }

    // Schedule next frame (~5 FPS to conserve CPU)
    if (isAnalyzingRef.current) {
      animationRef.current = setTimeout(() => processFrameRef.current?.(), 200);
    }
  }, []);

  useEffect(() => {
    processFrameRef.current = processFrame;
  }, [processFrame]);

  // ─── Start / Stop Analysis ───────────────────────────────────────
  const startAnalysis = useCallback(async () => {
    if (!streamRef.current && !isWebcamActive) return;

    const models = await initMediaPipe();
    if (!models) return;

    // Reset accumulators
    metricsAccRef.current = {
      frameCount: 0,
      eyeContactFrames: 0,
      totalHeadStability: 0,
      totalShoulderStability: 0,
      poseFramesCount: 0,
      gazeHistory: [],
      prevNosePos: null,
    };

    setAllSnapshots([]);
    setAggregateMetrics(null);
    startTimeRef.current = Date.now();
    lastSnapshotTimeRef.current = 0;
    isAnalyzingRef.current = true;
    setIsAnalyzing(true);

    processFrame();
  }, [isWebcamActive, initMediaPipe, processFrame]);

  const stopAnalysis = useCallback(() => {
    isAnalyzingRef.current = false;
    setIsAnalyzing(false);

    if (animationRef.current) {
      clearTimeout(animationRef.current);
    }

    // Compute final aggregates
    const acc = metricsAccRef.current;

    let eyeContactScore = 85;
    let headStabilityAvg = 85;
    let bodyAvg = 85;

    if (acc.frameCount > 0) {
      eyeContactScore = Math.round((acc.eyeContactFrames / acc.frameCount) * 100);
      headStabilityAvg = Math.round(acc.totalHeadStability / acc.frameCount);
      bodyAvg = acc.poseFramesCount > 0 
        ? Math.round(acc.totalShoulderStability / acc.poseFramesCount) 
        : 85;
    }

    // Longest distraction (consecutive false entries in gazeHistory)
    let longestDistraction = 0;
    let currentStreak = 0;
    for (const lookingAtScreen of acc.gazeHistory) {
      if (!lookingAtScreen) {
        currentStreak++;
        longestDistraction = Math.max(longestDistraction, currentStreak);
      } else {
        currentStreak = 0;
      }
    }
    const longestDistractionSeconds = Math.round((longestDistraction * 0.2) * 10) / 10;

    const confidenceScore = Math.min(100, Math.max(15, Math.round(headStabilityAvg * 0.55 + eyeContactScore * 0.45)));
    const engagementScore = Math.min(100, Math.max(15, Math.round(eyeContactScore * 0.55 + headStabilityAvg * 0.45)));

    const final = {
      eyeContactScore: Math.min(100, Math.max(10, eyeContactScore)),
      confidenceScore,
      bodyLanguageScore: Math.min(100, Math.max(10, bodyAvg)),
      engagementScore,
      smileScore: 0,
      screenFocusPercentage: Math.min(100, Math.max(10, eyeContactScore)),
      lookingAwayPercentage: Math.max(0, 100 - eyeContactScore),
      longestDistractionSeconds,
      smileFrequency: 0,
      averageSmileDuration: 0,
    };

    setAggregateMetrics(final);
    return final;
  }, []);

  // Auto-start analysis when webcam is enabled
  useEffect(() => {
    if (isWebcamActive && !isAnalyzingRef.current) {
      startAnalysis();
    } else if (!isWebcamActive && isAnalyzingRef.current) {
      stopAnalysis();
    }
  }, [isWebcamActive, startAnalysis, stopAnalysis]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isAnalyzingRef.current = false;
      if (animationRef.current) clearTimeout(animationRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  return {
    videoRef,
    canvasRef,
    isWebcamActive,
    isModelLoading,
    isAnalyzing,
    currentMetrics,
    allSnapshots,
    aggregateMetrics,
    webcamStream,
    toggleWebcam,
    startAnalysis,
    stopAnalysis,
  };
}
