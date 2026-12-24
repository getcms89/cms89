<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\UI\Http;

use Cms89\Cms\Plugins\Contracts\BrowserPluginInstaller;
use Cms89\Cms\Plugins\Contracts\PluginInstaller;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\UI\Form\PluginUploadType;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\Form\Extension\Core\Type\CheckboxType;
use Symfony\Component\Form\FormError;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Csrf\CsrfTokenManagerInterface;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Validator\Constraints\IsTrue;

#[IsGranted('ROLE_ADMIN')]
#[IsGranted('IS_AUTHENTICATED_FULLY')]
final class ZipPluginController extends AbstractController
{
    public function __construct(private readonly PluginInstaller $installer, private readonly PluginManager $plugins)
    {
    }

    #[Route('/admin/plugins/finish', name: 'admin_plugin_finish', methods: ['POST'])]
    public function finish(Request $request): Response
    {
        $ticket = $request->request->getString('ticket');
        if (!$this->installer instanceof BrowserPluginInstaller || !$this->installer->available()
            || !$this->isCsrfTokenValid('plugin_finish', $request->request->getString('_token'))) {
            throw $this->createAccessDeniedException();
        }
        try {
            $id = $this->installer->finish($ticket);
            $this->addFlash('success', 'Plugin change completed.');

            return $this->redirectToRoute('admin_plugins', ['_fragment' => 'plugin-'.$id], 303);
        } catch (UserFacingError $error) {
            $this->addFlash('error', $error->getMessage());

            return $this->redirectToRoute('admin_plugins', status: 303);
        }
    }

    #[Route('/admin/plugins/{id}/zip/{operation}', name: 'admin_plugin_zip', requirements: ['id' => '[a-z][a-z0-9]*(?:-[a-z0-9]+)*', 'operation' => 'update|uninstall'], methods: ['GET', 'POST'])]
    public function manage(string $id, string $operation, Request $request, CsrfTokenManagerInterface $tokens): Response
    {
        if (!$this->installer->available()) {
            throw $this->createAccessDeniedException();
        }
        $revision = $this->installer->revision($id);
        if (null === $revision) {
            throw $this->createNotFoundException();
        }
        $plugin = $this->plugins->get($id);
        $remove = 'uninstall' === $operation;
        $options = ['csrf_token_id' => 'zip_'.$operation.'_'.$id.'_'.$revision];
        $form = $remove
            ? $this->createFormBuilder(null, $options)->add('confirm', CheckboxType::class, [
                'label' => 'I want to uninstall '.$plugin->name.'.',
                'constraints' => [new IsTrue(message: 'Confirm the removal to continue.')],
            ])->getForm()
            : $this->createForm(PluginUploadType::class, null, $options);
        $form->handleRequest($request);
        if ($request->isMethod('POST')) {
            if (!$form->isSubmitted()) {
                $form->addError(new FormError('The plugin action was missing. Try again.'));
            } elseif ($form->isValid()) {
                try {
                    if ('cli' !== PHP_SAPI && $this->installer instanceof BrowserPluginInstaller) {
                        $upload = $remove ? null : $form->get('archive')->getData();
                        if (!$remove && !$upload instanceof UploadedFile) {
                            throw new UserFacingError('Choose a plugin ZIP file.');
                        }

                        $csrf = $tokens->getToken('plugin_finish')->getValue();

                        return $this->render('@plugins/finish.html.twig', [
                            'csrf' => $csrf,
                            'ticket' => $this->installer->stage($id, $upload?->getPathname(), $csrf), 'action' => $operation,
                        ], new Response(headers: ['Cache-Control' => 'private, no-store']));
                    }
                    if ($remove) {
                        $this->installer->uninstall($id);
                        $this->addFlash('success', $plugin->name.' uninstalled. Settings and saved data were kept.');

                        return $this->redirectToRoute('admin_plugins', status: 303);
                    }
                    $file = $form->get('archive')->getData();
                    if (!$file instanceof UploadedFile) {
                        throw new UserFacingError('Choose a plugin ZIP file.');
                    }
                    $this->installer->update($id, $file->getPathname());
                    $this->addFlash('success', $plugin->name.' updated. Its settings and activation status were kept.');

                    return $this->redirectToRoute('admin_plugins', ['_fragment' => 'plugin-'.$id], 303);
                } catch (UserFacingError $error) {
                    $form->addError(new FormError($error->getMessage()));
                }
            }
        }

        return $this->render('@plugins/zip.html.twig', [
            'plugin' => $plugin,
            'remove' => $remove,
            'form' => $form,
        ], new Response(status: $request->isMethod('POST') ? 422 : 200, headers: ['Cache-Control' => 'private, no-store']));
    }
}
