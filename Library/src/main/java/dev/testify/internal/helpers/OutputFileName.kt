/*
 * The MIT License (MIT)
 *
 * Copyright (c) 2023 ndtp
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
package dev.testify.internal.helpers

import android.content.Context
import androidx.test.platform.app.InstrumentationRegistry
import dev.testify.TestDescription
import dev.testify.core.DeviceStringFormatter
import dev.testify.core.formatDeviceString
import dev.testify.internal.extensions.TestInstrumentationRegistry
import dev.testify.testDescription

/**
 * Helper extension method to get the output file name for a [Context].
 *
 * @param description The [TestDescription] to use for the file name.
 * @param format The format to use for the file name. Defaults to the `outputFileNameFormat`
 *   instrumentation argument, or `c_n` when it is not set.
 * @return The output file name.
 *
 * @see [formatDeviceString]
 * @see [DeviceStringFormatter]
 */
fun Context.outputFileName(
    description: TestDescription = InstrumentationRegistry.getInstrumentation().testDescription,
    format: String = TestInstrumentationRegistry.getOutputFileNameFormat()
) = formatDeviceString(
    formatter = DeviceStringFormatter(
        targetContext = this,
        testName = description.nameComponents
    ),
    format = format
)
