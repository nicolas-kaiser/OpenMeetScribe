package com.openmeetscribeapp.whisper

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.module.annotations.ReactModule
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder

@ReactModule(name = WhisperModule.NAME)
class WhisperModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        const val NAME = "WhisperModule"
    }

    private val whisperLib = WhisperLib()
    private val scope = CoroutineScope(Dispatchers.IO + SupervisorJob())

    override fun getName(): String = NAME

    @ReactMethod
    fun loadModel(modelPath: String, promise: Promise) {
        scope.launch {
            try {
                val file = File(modelPath)
                if (!file.exists()) {
                    promise.reject("MODEL_NOT_FOUND", "Model file not found: $modelPath")
                    return@launch
                }
                val result = whisperLib.loadModel(modelPath)
                promise.resolve(result)
            } catch (e: Exception) {
                promise.reject("LOAD_ERROR", e.message ?: "Unknown error", e)
            }
        }
    }

    @ReactMethod
    fun isModelLoaded(promise: Promise) {
        promise.resolve(whisperLib.isModelLoaded())
    }

    @ReactMethod
    fun transcribe(audioPath: String, language: String, promise: Promise) {
        scope.launch {
            try {
                val audioData = readPcmAsFloat(audioPath)
                if (audioData == null) {
                    promise.reject("AUDIO_ERROR", "Failed to read audio file: $audioPath")
                    return@launch
                }
                val jsonResult = whisperLib.transcribe(audioData, language)
                val result = Arguments.createMap()
                result.putString("json", jsonResult)
                promise.resolve(result)
            } catch (e: Exception) {
                promise.reject("TRANSCRIBE_ERROR", e.message ?: "Unknown error", e)
            }
        }
    }

    @ReactMethod
    fun releaseModel(promise: Promise) {
        scope.launch {
            try {
                whisperLib.releaseModel()
                promise.resolve(null)
            } catch (e: Exception) {
                promise.reject("RELEASE_ERROR", e.message ?: "Unknown error", e)
            }
        }
    }

    /**
     * Read a raw 16-bit little-endian PCM file (16 kHz mono) and normalise to
     * a float array in the range [-1, 1] as required by whisper.cpp.
     */
    private fun readPcmAsFloat(path: String): FloatArray? {
        return try {
            val bytes = File(path).readBytes()
            val shortBuf = ByteBuffer.wrap(bytes)
                .order(ByteOrder.LITTLE_ENDIAN)
                .asShortBuffer()
            FloatArray(shortBuf.remaining()) { shortBuf.get().toFloat() / 32768.0f }
        } catch (e: Exception) {
            null
        }
    }

    override fun onCatalystInstanceDestroy() {
        super.onCatalystInstanceDestroy()
        scope.cancel()
        whisperLib.releaseModel()
    }
}
