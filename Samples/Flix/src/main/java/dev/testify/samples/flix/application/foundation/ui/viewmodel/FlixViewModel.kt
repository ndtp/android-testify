/*
 * The MIT License (MIT)
 *
 * Copyright (c) 2026 ndtp
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */
package dev.testify.samples.flix.application.foundation.ui.viewmodel

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import dev.testify.samples.flix.application.foundation.ui.state.ScreenState
import dev.testify.samples.flix.application.foundation.ui.state.UnsetScreenState
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.collect
import kotlinx.coroutines.flow.onCompletion
import kotlinx.coroutines.flow.onEach
import kotlinx.coroutines.flow.onStart
import kotlinx.coroutines.launch

/**
 * Base class for the Flix screens' view models.
 *
 * It holds the [ScreenState] that a screen renders, and collects a use case's results into it, so a
 * new screen's view model only has to say how to map those results.
 *
 * `FlixLibrary` has a base view model of its own, `dev.testify.samples.flix.ui.base.BaseViewModel`. That one is
 * event-stream MVI over `BaseState`, `BaseEvent` and `BaseEffect`, and `CastDetailViewModel` uses it. The app's screens
 * render a [ScreenState] and send system actions on a separate flow, which `BaseViewModel` has no place for, so a new
 * app screen extends this class.
 */
abstract class FlixViewModel : ViewModel() {

    /** The tag for this view model's log messages: its class name. */
    protected val logTag: String = this::class.java.simpleName

    private val _screenState = MutableStateFlow<ScreenState>(UnsetScreenState)

    /** The state the screen renders. It starts as [UnsetScreenState]. */
    val screenState: StateFlow<ScreenState> = _screenState.asStateFlow()

    protected fun updateScreenState(newScreenState: ScreenState) {
        _screenState.value = newScreenState
    }

    /**
     * Collect [results] in [viewModelScope], passing each one to [onResult].
     *
     * Collection is logged when it starts and finishes, and an exception is logged rather than
     * crashing the app.
     *
     * @param useCaseName the use case's name, for the log messages.
     * @param onStart called before the first result, to show an initial state.
     */
    protected fun <T> collectUseCase(
        useCaseName: String,
        results: Flow<T>,
        onStart: () -> Unit = {},
        onResult: (T) -> Unit
    ) {
        viewModelScope.launch {
            results
                .onStart {
                    Log.d(logTag, "Began collecting from $useCaseName")
                    onStart()
                }
                .onEach { onResult(it) }
                .onCompletion { Log.d(logTag, "Finished collecting from $useCaseName") }
                .catch { Log.e(logTag, "Exception while collecting from $useCaseName", it) }
                .collect()
        }
    }
}
