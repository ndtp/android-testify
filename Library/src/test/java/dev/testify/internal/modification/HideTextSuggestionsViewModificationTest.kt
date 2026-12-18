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
package dev.testify.internal.modification

import android.text.Editable
import android.text.InputType
import android.text.Spannable
import android.text.Spanned
import android.text.style.SuggestionSpan
import android.widget.EditText
import dev.testify.internal.modification.HideTextSuggestionsViewModification.SuggestionSpanRemover
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import org.junit.Test

class HideTextSuggestionsViewModificationTest {

    private val existingSpan = mockk<SuggestionSpan>()
    private val text = mockk<Editable>(relaxed = true) {
        every { length } returns 10
        every { getSpans(0, 10, SuggestionSpan::class.java) } returns arrayOf(existingSpan)
        every { getSpans(0, 10, SuggestionSpanRemover::class.java) } returns emptyArray()
    }
    private val editText = mockk<EditText>(relaxed = true) {
        every { inputType } returns InputType.TYPE_CLASS_TEXT
        every { this@mockk.text } returns this@HideTextSuggestionsViewModificationTest.text
    }

    @Test
    fun `WHEN modified THEN suggestions are disabled`() {
        HideTextSuggestionsViewModification().modify(editText)

        verify { editText.inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS }
    }

    @Test
    fun `WHEN modified THEN existing suggestion spans are removed`() {
        HideTextSuggestionsViewModification().modify(editText)

        verify { text.removeSpan(existingSpan) }
    }

    @Test
    fun `WHEN modified THEN a watcher is attached for suggestions that arrive later`() {
        HideTextSuggestionsViewModification().modify(editText)

        verify { text.setSpan(any<SuggestionSpanRemover>(), 0, 10, Spanned.SPAN_INCLUSIVE_INCLUSIVE) }
    }

    @Test
    fun `WHEN modified twice THEN only one watcher is attached`() {
        every { text.getSpans(0, 10, SuggestionSpanRemover::class.java) } returns arrayOf(SuggestionSpanRemover())

        HideTextSuggestionsViewModification().modify(editText)

        verify(exactly = 0) { text.setSpan(any<SuggestionSpanRemover>(), any(), any(), any()) }
    }

    @Test
    fun `WHEN a suggestion span is added later THEN the watcher removes it`() {
        val spannable = mockk<Spannable>(relaxed = true)
        val lateSpan = mockk<SuggestionSpan>()

        SuggestionSpanRemover().onSpanAdded(spannable, lateSpan, 0, 4)

        verify { spannable.removeSpan(lateSpan) }
    }

    @Test
    fun `WHEN any other span is added THEN the watcher leaves it`() {
        val spannable = mockk<Spannable>(relaxed = true)

        SuggestionSpanRemover().onSpanAdded(spannable, Any(), 0, 4)

        verify(exactly = 0) { spannable.removeSpan(any()) }
    }
}
