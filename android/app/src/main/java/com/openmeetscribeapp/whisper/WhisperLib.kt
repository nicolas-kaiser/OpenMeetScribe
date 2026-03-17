package com.openmeetscribeapp.whisper

class WhisperLib {
    companion object {
        init {
            System.loadLibrary("whisper-jni")
        }
    }

    external fun loadModel(modelPath: String): Boolean
    external fun isModelLoaded(): Boolean
    external fun transcribe(audioData: FloatArray, language: String): String
    external fun releaseModel()
}
