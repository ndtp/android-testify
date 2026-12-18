/*
 * The MIT License (MIT)
 *
 * Copyright (c) 2024-2026 ndtp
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
package dev.testify.actions.utility

import com.intellij.openapi.actionSystem.ActionUpdateThread
import com.intellij.openapi.actionSystem.AnAction
import com.intellij.openapi.actionSystem.AnActionEvent
import com.intellij.openapi.externalSystem.util.ExternalSystemApiUtil
import com.intellij.openapi.fileEditor.FileEditorManager
import com.intellij.openapi.fileEditor.OpenFileDescriptor
import com.intellij.openapi.module.Module
import com.intellij.openapi.module.ModuleUtilCore
import com.intellij.openapi.project.Project
import com.intellij.openapi.vfs.VirtualFile
import com.intellij.psi.PsiElement
import com.intellij.psi.PsiFile
import com.intellij.psi.PsiMethod
import com.intellij.psi.search.FilenameIndex
import com.intellij.psi.search.GlobalSearchScope
import dev.testify.TestFlavor
import dev.testify.baselineImageName
import dev.testify.findBaselineImageFiles
import dev.testify.getVirtualFile
import dev.testify.inTestProject
import dev.testify.nearestByPath
import org.jetbrains.kotlin.psi.KtFile

abstract class BaseUtilityAction : AnAction() {

    override fun getActionUpdateThread() = ActionUpdateThread.BGT

    protected fun navigateToMethod(psiMethod: PsiMethod, project: Project) {
        val psiFile = psiMethod.containingFile.virtualFile
        val descriptor = OpenFileDescriptor(project, psiFile, psiMethod.textOffset)
        FileEditorManager.getInstance(project).openTextEditor(descriptor, true)
    }

    protected fun AnActionEvent.findSourceFile(): PsiMethod? {
        val imageFile = this.getVirtualFile()
        val project = this.project
        if (imageFile != null && project != null) {
            TestFlavor.entries.forEach { testFlavor ->
                val method = testFlavor.findSourceMethod(imageFile, project)
                if (method != null) return method
            }
        }
        return null
    }

    /**
     * The baseline image for [baselineImageName] in [currentFile]'s own Gradle project, or `null` if it has none.
     *
     * Both flavours name their baselines predictably — Testify as `Class_method.png`, Paparazzi as
     * the same with the package prefixed — so both candidates are exact names the filename index can
     * answer directly. That matters because this runs in `update()`: [findBaselineImageFiles] has to
     * enumerate every image in the scope, which in an Android project means every drawable.
     *
     * The search covers the whole project, because the Paparazzi baselines sit outside any source
     * root and so outside the module's content scope. A project can hold more than one file with
     * either name, though: the Testify and Paparazzi samples share class names, and two Testify
     * modules can too. [inTestProject] keeps only the files in the test's own Gradle project, so a
     * test with no baseline of its own resolves to nothing rather than to another test's, and
     * "Reveal" and "Delete" are disabled for it. [nearestByPath] then picks between what's left.
     *
     * [findBaselineImageFiles] remains the last resort, for the layouts neither name shape covers —
     * a nested test class, which Paparazzi flattens as `Outer_Inner`, or a custom `SnapshotHandler`.
     * Its `_`-anchored match is what stops that wider search resolving to a similarly named test.
     */
    protected fun findBaselineImage(currentFile: PsiFile, baselineImageName: String): VirtualFile? {
        val project = currentFile.project
        val projectScope = GlobalSearchScope.projectScope(project)
        val testFilePath = currentFile.virtualFile?.path.orEmpty()
        val testProjectDirectory = ModuleUtilCore.findModuleForPsiElement(currentFile)?.gradleProjectDirectory()

        val packageName = (currentFile as? KtFile)?.packageFqName?.asString().orEmpty()
        val candidateNames = if (packageName.isEmpty()) {
            listOf(baselineImageName)
        } else {
            listOf(baselineImageName, "${packageName}_$baselineImageName")
        }

        fun ownBaseline(candidates: Collection<VirtualFile>): VirtualFile? {
            val own = inTestProject(testProjectDirectory, candidates) { file ->
                ModuleUtilCore.findModuleForFile(file, project)?.gradleProjectDirectory()
            }
            return nearestByPath(testFilePath, own) { it.path }
        }

        val exactMatches = candidateNames.flatMap { name -> FilenameIndex.getVirtualFilesByName(name, projectScope) }
        return ownBaseline(exactMatches) ?: ownBaseline(findBaselineImageFiles(baselineImageName, projectScope))
    }

    /** The directory of the Gradle project this module belongs to, shared by all of its source set modules. */
    private fun Module.gradleProjectDirectory(): String? = ExternalSystemApiUtil.getExternalProjectPath(this)

    protected fun isBaselineInProject(anchorElement: PsiElement): Boolean =
        (findBaselineImage(anchorElement.containingFile, anchorElement.baselineImageName) != null)

    protected fun shortDisplayName(anchorElement: PsiElement): String {
        val fullName = anchorElement.baselineImageName.replace("_", "__")

        return if (fullName.length > 43) {
            val names = fullName.split("__")
            "${names[0].take(18)}...${names[1].takeLast(22)}"
        } else {
            fullName
        }
    }
}
