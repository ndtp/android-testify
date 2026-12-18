/*
 * The MIT License (MIT)
 *
 * Modified work copyright (c) 2022 ndtp
 * Original work copyright (c) 2019 Shopify Inc.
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

import android.text.InputType
import android.text.SpanWatcher
import android.text.Spannable
import android.text.Spanned
import android.text.style.SuggestionSpan
import android.view.View
import android.widget.EditText
import dev.testify.core.TestifyConfiguration

/**
 * A [ViewModification] that hides the text suggestions on an [EditText].
 *
 * This stops the default text suggestions from appearing when typing in an [EditText]. This is useful for ensuring that
 * screenshots do not accidentally capture the suggestions, such as the spell checker's underline on a misspelled word.
 *
 * @see TestifyConfiguration.hideTextSuggestions
 */
class HideTextSuggestionsViewModification : ViewModification() {

    /**
     * Modifies the view by hiding the text suggestions.
     *
     * Adding [InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS] to the input type stops new suggestions, but on its own it is
     * not reliable:
     * - It does not always remove the [SuggestionSpan]s already on the text.
     * - The spell checker runs asynchronously, so results requested before the flag was set can arrive afterwards
     *   and add their spans back.
     *
     * So this also removes the existing spans, and leaves a [SpanWatcher] on the text that removes any that are
     * added later.
     */
    override fun performModification(view: View) {
        val editText = view as EditText
        editText.inputType = editText.inputType or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS

        val text = editText.text ?: return
        text.getSpans(0, text.length, SuggestionSpan::class.java).forEach(text::removeSpan)
        if (text.getSpans(0, text.length, SuggestionSpanRemover::class.java).isEmpty()) {
            text.setSpan(SuggestionSpanRemover(), 0, text.length, Spanned.SPAN_INCLUSIVE_INCLUSIVE)
        }
    }

    /**
     * Returns true if the view is an [EditText] with an input type.
     */
    override fun qualifies(view: View): Boolean {
        return view is EditText && view.inputType != 0
    }

    /**
     * Removes each [SuggestionSpan] as it is added to the text it is attached to.
     */
    internal class SuggestionSpanRemover : SpanWatcher {
        override fun onSpanAdded(text: Spannable, what: Any, start: Int, end: Int) {
            if (what is SuggestionSpan) text.removeSpan(what)
        }

        override fun onSpanRemoved(text: Spannable, what: Any, start: Int, end: Int) = Unit

        override fun onSpanChanged(text: Spannable, what: Any, ostart: Int, oend: Int, nstart: Int, nend: Int) = Unit
    }
}
